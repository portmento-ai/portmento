"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useAgent } from "@copilotkit/react-core/v2";
import type { MessageStatus, PortmentoAttachment, PortmentoMessage, PortmentoToolCall, UsePortmentoChatReturn } from "../types.js";
import { usePortmentoContext } from "../provider/PortmentoProvider.js";
import { useRunPhase } from "./useRunPhase.js";
import { useAgentMessages } from "./useAgentMessages.js";

export type UsePortmentoChatOptions = {
  /** Auto-clear message status after successful send (ms). Set to 0 to disable. Default: 1500 */
  statusClearDelay?: number;
};

async function* parseSSE(response: Response): AsyncGenerator<Record<string, unknown>> {
  const reader = response.body!.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const chunks = buffer.split("\n\n");
    buffer = chunks.pop() ?? "";
    for (const chunk of chunks) {
      const dataLine = chunk.split("\n").find(l => l.startsWith("data: "));
      if (dataLine) {
        try { yield JSON.parse(dataLine.slice(6)); } catch { /* ignore */ }
      }
    }
  }
}

/**
 * Interleave direct-path responses into the message list, placing each
 * response right after the user message that triggered it.
 */
function interleaveDirectMessages(
  messages: PortmentoMessage[],
  directResponses: Map<string, PortmentoMessage>,
  streamingUserMsgId: string | null,
  streamingMsg: PortmentoMessage | null,
): PortmentoMessage[] {
  if (directResponses.size === 0 && !streamingMsg) return messages;
  const confirmedIds = new Set(messages.map(m => m.id));
  const result: PortmentoMessage[] = [];
  for (const msg of messages) {
    result.push(msg);
    if (msg.role === "user") {
      // Insert completed direct response right after its user message
      const response = directResponses.get(msg.id);
      if (response && !confirmedIds.has(response.id)) {
        result.push(response);
      }
      // Insert streaming message right after the user message that triggered it
      if (streamingMsg && streamingUserMsgId === msg.id && !confirmedIds.has(streamingMsg.id)) {
        result.push(streamingMsg);
      }
    }
  }
  return result;
}

/** Convert accumulated tool call map into PortmentoToolCall array */
function buildToolCalls(pending: Map<string, { name: string; args: string }>): PortmentoToolCall[] {
  const result: PortmentoToolCall[] = [];
  for (const [id, { name, args }] of pending) {
    result.push({ id, function: { name, arguments: args } });
  }
  return result;
}

export function usePortmentoChat(
  options: UsePortmentoChatOptions = {}
): UsePortmentoChatReturn {
  const { statusClearDelay = 1500 } = options;

  const { agentId, fetchAgui } = usePortmentoContext();
  const { agent } = useAgent({ agentId });

  const agentRef = useRef(agent);
  agentRef.current = agent;

  const runningRef = useRef(false);
  // Persists attachment info so it can be re-merged into settled messages
  // (agent state only stores text, not attachments)
  const attachmentStoreRef = useRef<Map<string, PortmentoAttachment[]>>(new Map());

  const { runPhase, activeToolCalls, activeToolLabel, activeDisplayTools, runStartAssistantCount, forceTextStream } =
    useRunPhase(agent, agentRef);

  const { agentMessages, messages, addOptimisticMessage, removeOptimisticMessage } =
    useAgentMessages(agent);

  // Direct fetch state (bypasses CopilotKit for image messages)
  const [directStreamMessage, setDirectStreamMessage] = useState<PortmentoMessage | null>(null);
  // Maps user message ID → completed assistant response from the direct path.
  // Keyed by user ID so we can insert the response in the correct position.
  const [directResponses, setDirectResponses] = useState<Map<string, PortmentoMessage>>(() => new Map());
  // Tracks which user message the current direct stream belongs to
  const directRunUserIdRef = useRef<string | null>(null);
  const isDirectRunningRef = useRef(false);
  const [isDirectRunning, setIsDirectRunning] = useState(false);

  const isLoading = (agent?.isRunning ?? false) || isDirectRunning;

  // Build the ordered message list: messages + direct responses interleaved in order
  const orderedMessages = useMemo(
    () => interleaveDirectMessages(messages, directResponses, directRunUserIdRef.current, directStreamMessage),
    [messages, directResponses, directStreamMessage]
  );

  const { settledMessages, currentRunMessages } = useMemo(() => {
    if (!isLoading) {
      return { settledMessages: orderedMessages, currentRunMessages: [] as PortmentoMessage[] };
    }
    // CopilotKit run: the last user message is always the one that triggered
    // this run (users can't send while loading). Everything up to and including
    // it is settled; only assistant messages after it are from the current run.
    // This avoids depending on runStartAssistantCount which can be stale.
    if (!isDirectRunning) {
      let lastUserIdx = -1;
      for (let i = orderedMessages.length - 1; i >= 0; i--) {
        if (orderedMessages[i].role === "user") { lastUserIdx = i; break; }
      }
      const splitIdx = lastUserIdx + 1;
      return {
        settledMessages: orderedMessages.slice(0, splitIdx),
        currentRunMessages: orderedMessages.slice(splitIdx),
      };
    }
    // Direct run: everything settled except the streaming message
    const settled = orderedMessages.filter(m => m.id !== directStreamMessage?.id);
    const streaming = directStreamMessage ? [directStreamMessage] : [];
    return { settledMessages: settled, currentRunMessages: streaming };
  }, [isLoading, isDirectRunning, orderedMessages, runStartAssistantCount, directStreamMessage]);

  // Fallback: if text appears in agent.messages before the text events fire, advance the phase.
  useEffect(() => {
    if (!isLoading || runPhase === "text_stream" || runPhase === "idle") return;
    const newMessages = agentMessages
      .filter(m => m.role === "assistant")
      .slice(runStartAssistantCount);
    if (newMessages.some(m => m.content.trim().length > 0)) {
      forceTextStream();
    }
  }, [agentMessages, isLoading, runPhase, runStartAssistantCount, forceTextStream]);

  const [error, setError] = useState<string | null>(null);
  const [lastFailedMessageId, setLastFailedMessageId] = useState<string | null>(null);
  const [messageStatus, setMessageStatus] = useState<Record<string, MessageStatus>>({});

  const scheduleStatusClear = useCallback((id: string) => {
    if (statusClearDelay <= 0) return;
    setTimeout(() => {
      setMessageStatus(prev => { const { [id]: _, ...rest } = prev; return rest; });
    }, statusClearDelay);
  }, [statusClearDelay]);

  const executeRun = useCallback(async () => {
    if (!agent) throw new Error("No agent");
    const countBefore = (agentRef.current?.messages ?? []).filter(m => m.role === "assistant").length;
    await agent.runAgent();
    const countAfter = (agentRef.current?.messages ?? []).filter(m => m.role === "assistant").length;
    if (countAfter <= countBefore) {
      throw new Error("Connection failed. The agent did not respond — please try again.");
    }
  }, [agent]);

  /**
   * Direct fetch path for image messages — bypasses CopilotKit transport.
   * Uses the ag-ui endpoint directly so multimodal content is not stripped.
   * After completion, syncs text content back into CopilotKit for history continuity.
   */
  const sendMessageDirect = useCallback(async (
    messageId: string,
    displayText: string,
    backendText: string,
    attachments: PortmentoAttachment[],
  ) => {
    const agentAny = agentRef.current as unknown as Record<string, unknown>;
    const threadId = (agentAny?.threadId ?? agentAny?.sessionId ?? agentAny?.thread_id ?? "default") as string;

    const body = {
      threadId,
      runId: crypto.randomUUID(),
      messages: [{
        id: messageId,
        role: "user",
        content: [
          { type: "text", text: backendText },
          ...attachments.map(a => ({ type: "binary", mimeType: a.mimeType, data: a.base64, filename: a.fileName })),
        ],
      }],
      tools: [],
      context: [],
      forwardedProps: {},
      state: {},
    };

    const response = await fetchAgui(body);

    if (!response.ok) {
      throw new Error(`Request failed: ${response.status}`);
    }

    const assistantMessageId = crypto.randomUUID();
    let assistantContent = "";
    // Accumulate tool calls from SSE events (e.g. display_options_choice_selector)
    const pendingToolCalls = new Map<string, { name: string; args: string }>();

    for await (const event of parseSSE(response)) {
      if (event.type === "TEXT_MESSAGE_CONTENT" && typeof event.delta === "string") {
        assistantContent += event.delta;
        const toolCalls = buildToolCalls(pendingToolCalls);
        setDirectStreamMessage({ id: assistantMessageId, role: "assistant", content: assistantContent, toolCalls });
      } else if (event.type === "TOOL_CALL_START") {
        const id = (event.toolCallId ?? event.tool_call_id ?? crypto.randomUUID()) as string;
        const name = (event.toolCallName ?? event.tool_call_name ?? "") as string;
        pendingToolCalls.set(id, { name, args: "" });
      } else if (event.type === "TOOL_CALL_ARGS") {
        const id = (event.toolCallId ?? event.tool_call_id) as string;
        const entry = pendingToolCalls.get(id);
        if (entry && typeof event.delta === "string") {
          entry.args += event.delta;
        }
      } else if (event.type === "TOOL_CALL_END") {
        // Tool call is complete — update streaming message with accumulated tool calls
        const toolCalls = buildToolCalls(pendingToolCalls);
        setDirectStreamMessage({ id: assistantMessageId, role: "assistant", content: assistantContent, toolCalls });
      } else if (event.type === "RUN_ERROR") {
        throw new Error((event.message as string) || "Agent error");
      }
    }

    const finalToolCalls = buildToolCalls(pendingToolCalls);

    // Sync back into CopilotKit state for conversation continuity on subsequent text messages
    if (agentRef.current) {
      agentRef.current.addMessage({ id: messageId, role: "user", content: displayText } as Parameters<typeof agentRef.current.addMessage>[0]);
      if (assistantContent) {
        agentRef.current.addMessage({ id: assistantMessageId, role: "assistant", content: assistantContent } as Parameters<typeof agentRef.current.addMessage>[0]);
      }
    }

    // Store the assistant response keyed by user message ID for correct ordering
    if (assistantContent || finalToolCalls.length) {
      setDirectResponses(prev => {
        const next = new Map(prev);
        next.set(messageId, {
          id: assistantMessageId,
          role: "assistant",
          content: assistantContent,
          toolCalls: finalToolCalls.length ? finalToolCalls : undefined,
        });
        return next;
      });
    }
    setDirectStreamMessage(null);
  }, [fetchAgui]);

  const sendMessage = useCallback(async (text: string, attachments?: PortmentoAttachment[], backendText?: string) => {
    if (!agent || (!text.trim() && !attachments?.length) || runningRef.current) return;
    runningRef.current = true;
    const messageId = crypto.randomUUID();
    const trimmed = text.trim();
    const effectiveBackendText = backendText?.trim() || trimmed;

    setError(null);
    setLastFailedMessageId(null);
    addOptimisticMessage({ id: messageId, role: "user", content: trimmed, attachments });
    setMessageStatus(prev => ({ ...prev, [messageId]: "sending" }));

    try {
      if (attachments?.length) {
        // Image message — go direct to the ag-ui endpoint.
        attachmentStoreRef.current.set(messageId, attachments);
        directRunUserIdRef.current = messageId;
        isDirectRunningRef.current = true;
        setIsDirectRunning(true);
        await sendMessageDirect(messageId, trimmed, effectiveBackendText, attachments);
        // Don't removeOptimisticMessage — let it auto-suppress via confirmedIds
      } else {
        // Text-only — use CopilotKit transport as normal
        agent.addMessage({ id: messageId, role: "user", content: effectiveBackendText } as Parameters<typeof agent.addMessage>[0]);
        await executeRun();
        removeOptimisticMessage(messageId);
      }

      setMessageStatus(prev => ({ ...prev, [messageId]: "sent" }));
      scheduleStatusClear(messageId);
    } catch (err) {
      const isAbort =
        err instanceof Error &&
        (err.name === "AbortError" ||
          err.message.toLowerCase().includes("abort") ||
          err.message.toLowerCase().includes("cancel"));
      if (isAbort) {
        setMessageStatus(prev => ({ ...prev, [messageId]: "sent" }));
      } else {
        const msg = err instanceof Error ? err.message : "Something went wrong sending your message.";
        setError(msg);
        setLastFailedMessageId(messageId);
        setMessageStatus(prev => ({ ...prev, [messageId]: "failed" }));
      }
      setDirectStreamMessage(null);
    } finally {
      runningRef.current = false;
      isDirectRunningRef.current = false;
      directRunUserIdRef.current = null;
      setIsDirectRunning(false);
    }
  }, [agent, addOptimisticMessage, removeOptimisticMessage, executeRun, scheduleStatusClear, sendMessageDirect]);

  const retry = useCallback(async () => {
    if (!agent || !lastFailedMessageId || runningRef.current) return;
    runningRef.current = true;
    setError(null);
    const failedId = lastFailedMessageId;

    try {
      await executeRun();
      removeOptimisticMessage(failedId);
      setMessageStatus(prev => ({ ...prev, [failedId]: "sent" }));
      setLastFailedMessageId(null);
      scheduleStatusClear(failedId);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Retry failed. Please try again.");
      setMessageStatus(prev => ({ ...prev, [failedId]: "failed" }));
    } finally {
      runningRef.current = false;
    }
  }, [agent, lastFailedMessageId, executeRun, removeOptimisticMessage, scheduleStatusClear]);

  const stop = useCallback(() => {
    if (!agent) return;
    const anyAgent = agent as unknown as Record<string, unknown>;
    const stopFn =
      anyAgent.abortRun ?? anyAgent.stopAgent ?? anyAgent.abort ?? anyAgent.stop ?? anyAgent.cancel;
    if (typeof stopFn === "function") {
      try { (stopFn as () => void).call(agent); } catch { /* no-op */ }
    }
    runningRef.current = false;
  }, [agent]);

  const clearError = useCallback(() => {
    setError(null);
    setLastFailedMessageId(null);
  }, []);

  const getMessageStatus = useCallback(
    (id: string): MessageStatus | undefined => messageStatus[id],
    [messageStatus]
  );

  const reattachStoredAttachments = useCallback((items: PortmentoMessage[]) => {
    return items.map(m => {
      const saved = attachmentStoreRef.current.get(m.id);
      return saved && !m.attachments?.length ? { ...m, attachments: saved } : m;
    });
  }, []);

  // Final message lists: ordered + attachments re-merged
  const allMessages = useMemo(
    () => reattachStoredAttachments(orderedMessages),
    [orderedMessages, reattachStoredAttachments]
  );
  const settledMessagesWithAttachments = useMemo(
    () => reattachStoredAttachments(settledMessages),
    [settledMessages, reattachStoredAttachments]
  );
  const currentRunMessagesWithAttachments = useMemo(
    () => reattachStoredAttachments(currentRunMessages),
    [currentRunMessages, reattachStoredAttachments]
  );

  return {
    messages: allMessages,
    settledMessages: settledMessagesWithAttachments,
    currentRunMessages: currentRunMessagesWithAttachments,
    sendMessage,
    isLoading,
    stop,
    error,
    retry,
    clearError,
    canRetry: !!lastFailedMessageId,
    messageStatus,
    getMessageStatus,
    activeToolLabel,
    activeToolCalls,
    activeDisplayTools,
    runPhase,
  };
}
