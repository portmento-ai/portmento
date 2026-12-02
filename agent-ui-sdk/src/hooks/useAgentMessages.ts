"use client";

import { useCallback, useMemo, useState } from "react";
import type { useAgent } from "@copilotkit/react-core/v2";
import type { PortmentoMessage, PortmentoToolCall } from "../types.js";

type Agent = NonNullable<ReturnType<typeof useAgent>["agent"]>;

function renderContent(content: unknown): string {
  if (content === null || content === undefined) return "";
  if (typeof content === "string") return content;

  if (content && typeof content === "object") {
    const obj = content as Record<string, unknown>;
    const t = typeof obj.type === "string" ? obj.type.toLowerCase() : "";
    if (t.includes("tool") || t.includes("function") || t.includes("call")) return "";
    if (obj.toolCallId || obj.tool_call_id || obj.toolCallName || obj.tool_name) return "";
  }

  if (Array.isArray(content)) {
    const parts = content
      .map(p => {
        if (typeof p === "string") return p;
        if (p && typeof p === "object" && "text" in (p as Record<string, unknown>)) {
          const t = (p as Record<string, unknown>).text;
          return typeof t === "string" ? t : "";
        }
        return "";
      })
      .filter(Boolean);
    if (parts.length) return parts.join("");
  }

  try {
    const json = JSON.stringify(content);
    if (typeof json === "string" && json.length > 0) {
      return json.length > 2000 ? `${json.slice(0, 2000)}…` : json;
    }
  } catch {
    // ignore
  }

  return "";
}

export type UseAgentMessagesReturn = {
  agentMessages: PortmentoMessage[];
  messages: PortmentoMessage[];
  addOptimisticMessage: (msg: PortmentoMessage) => void;
  removeOptimisticMessage: (id: string) => void;
};

export function useAgentMessages(agent: Agent | null | undefined): UseAgentMessagesReturn {
  const [optimisticMessages, setOptimisticMessages] = useState<Map<string, PortmentoMessage>>(
    () => new Map()
  );

  const agentMessages: PortmentoMessage[] = useMemo(
    () => {
      const rawMsgs = agent?.messages ?? [];
      console.debug("[useAgentMessages] raw agent.messages:", JSON.stringify(rawMsgs.map(m => ({ role: (m as Record<string,unknown>).role, keys: Object.keys(m as Record<string,unknown>) }))));
      return rawMsgs
        .filter(msg => msg.role === "user" || msg.role === "assistant")
        .map(msg => {
          const raw = msg as Record<string, unknown>;
          const content = renderContent(raw.content);
          // Handle both camelCase and snake_case tool call keys
          const rawToolCalls = Array.isArray(raw.toolCalls) ? raw.toolCalls
            : Array.isArray(raw.tool_calls) ? raw.tool_calls
            : undefined;
          const toolCalls = rawToolCalls?.map((tc: Record<string, unknown>) => {
            const fn = tc.function as Record<string, unknown> | undefined;
            return {
              id: tc.id as string,
              function: {
                name: fn?.name as string ?? "",
                // arguments may already be parsed to an object; stringify if so
                arguments: typeof fn?.arguments === "string"
                  ? fn.arguments
                  : JSON.stringify(fn?.arguments ?? {}),
              },
            } as PortmentoToolCall;
          });
          return {
            id: msg.id,
            role: msg.role as "user" | "assistant",
            content,
            toolCalls: toolCalls?.length ? toolCalls : undefined,
          };
        })
        .filter(m => !(m.role === "assistant" && m.content.trim().length === 0 && !m.toolCalls?.length));
    },
    [agent?.messages]
  );

  const messages: PortmentoMessage[] = useMemo(() => {
    const confirmedIds = new Set(agentMessages.map(m => m.id));
    const pending = Array.from(optimisticMessages.values()).filter(m => !confirmedIds.has(m.id));
    return [...agentMessages, ...pending];
  }, [agentMessages, optimisticMessages]);

  const addOptimisticMessage = useCallback((msg: PortmentoMessage) => {
    setOptimisticMessages(prev => new Map(prev).set(msg.id, msg));
  }, []);

  const removeOptimisticMessage = useCallback((id: string) => {
    setOptimisticMessages(prev => {
      const next = new Map(prev);
      next.delete(id);
      return next;
    });
  }, []);

  return { agentMessages, messages, addOptimisticMessage, removeOptimisticMessage };
}
