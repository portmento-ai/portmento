"use client";

import {
  Component,
  type CSSProperties,
  Fragment,
  type ReactElement,
  type ReactNode,
  type RefObject,
  useCallback,
  useRef,
  useState
} from "react";
import type {PortmentoAttachment, PortmentoChatProps, PortmentoToolCall} from "../types.js";
import {mergeTheme} from "../theme/types.js";
import {UserBubble} from "./UserBubble.js";
import {AssistantBubble} from "./AssistantBubble.js";
import {TypingIndicator} from "./TypingIndicator.js";
import {Input} from "./Input.js";
import {usePortmentoChat} from "../hooks/usePortmentoChat.js";
import {useAutoScroll, useScrollAnchor} from "../hooks/useScrollAnchor.js";
import {
  ChoiceSelectorRenderer,
  ConfirmationDialogRenderer,
  CopyableCardRenderer,
  DataTableRenderer,
  ImagePreviewRenderer,
  InfoCardCompactRenderer,
  InfoCardRenderer,
  MapEmbedRenderer,
  ProgressTimelineRenderer,
} from "./widgets/renderers.js";
import {ToolCallSummary} from "./ToolCallSummary.js";
import {StarterPrompts} from "./StarterPrompts.js";

function renderWidget(tc: PortmentoToolCall, followUpUserMessage?: string): ReactElement | null {
  try {
    const parameters = JSON.parse(tc.function.arguments);
    switch (tc.function.name) {
      case "display_options_choice_selector":
        return <ChoiceSelectorRenderer parameters={parameters} status="complete" followUpUserMessage={followUpUserMessage} />;
      case "display_data_table":
        return <DataTableRenderer parameters={parameters} status="complete" />;
      case "display_progress_timeline":
        return <ProgressTimelineRenderer parameters={parameters} status="complete" />;
      case "display_info_card":
        return <InfoCardRenderer parameters={parameters} status="complete" />;
      case "display_info_card_compact":
        return <InfoCardCompactRenderer parameters={parameters} status="complete" />;
      case "display_copyable_card":
        return <CopyableCardRenderer parameters={parameters} status="complete" />;
      case "display_confirmation_dialog":
        return <ConfirmationDialogRenderer parameters={parameters} status="complete" followUpUserMessage={followUpUserMessage} />;
      case "display_image_preview":
        return <ImagePreviewRenderer parameters={parameters} status="complete" />;
      case "display_map":
        return <MapEmbedRenderer parameters={parameters} status="complete" />;
      default:
        return null;
    }
  } catch {
    return null;
  }
}

class ChatErrorBoundary extends Component<
  { children: ReactNode; fallback?: ReactNode },
  { error: Error | null; retryKey: number }
> {
  state = { error: null, retryKey: 0 };
  static getDerivedStateFromError(error: Error) {
    return { error };
  }
  componentDidCatch(error: Error, info: { componentStack: string }) {
    console.error("[PortmentoChat]", error, info.componentStack);
  }
  retry = () => {
    this.setState((prev) => ({ error: null, retryKey: prev.retryKey + 1 }));
  };
  render() {
    if (this.state.error) {
      return (
        this.props.fallback ?? (
          <div
            style={{
              padding: "16px",
              fontSize: "13px",
              opacity: 0.6,
              display: "flex",
              flexDirection: "column",
              gap: "8px",
            }}
          >
            <span>Chat is unavailable. Please try again later.</span>
            <button
              type="button"
              onClick={this.retry}
              style={{
                alignSelf: "flex-start",
                padding: "4px 10px",
                borderRadius: "6px",
                cursor: "pointer",
                fontSize: "12px",
              }}
            >
              Retry
            </button>
          </div>
        )
      );
    }
    return <Fragment key={this.state.retryKey}>{this.props.children}</Fragment>;
  }
}


const STARTER_PROMPTS = [
  { label: "Show undelivered consignments", prompt: "Show undelivered consignments" },
  { label: "Where is my consignment", prompt: "Where is my consignment" },
  { label: "Show ready to manifest freight", prompt: "Show ready to manifest freight" },
  { label: "Check my high priority consignments", prompt: "Check my high priority consignments" },
];

function PortmentoChatInner({
  theme: themeOverrides,
  components,
  className,
  style,
}: PortmentoChatProps) {
  const theme = mergeTheme(themeOverrides);

  // Prompt link → input bar
  const [promptValue, setPromptValue] = useState<string | undefined>(undefined);
  const handlePromptClick = useCallback((prompt: string) => {
    setPromptValue(prompt);
  }, []);
  const handlePromptConsumed = useCallback(() => {
    setPromptValue(undefined);
  }, []);

  // Pending file attachments (images + documents)
  type PendingFile = PortmentoAttachment & { id: string; textContent?: string };
  const [pendingFiles, setPendingFiles] = useState<PendingFile[]>([]);
  const dragCountRef = useRef(0);
  const [isDragOver, setIsDragOver] = useState(false);

  const isAcceptedFile = (f: File) =>
    f.type.startsWith("image/") || f.type === "application/pdf" || f.type === "text/csv" || f.name.endsWith(".csv");

  const addFiles = useCallback((files: File[]) => {
    for (const file of files) {
      if (isAcceptedFile(file)) {
        const reader = new FileReader();
        reader.onload = () => {
          const dataUrl = reader.result as string;
          const base64 = dataUrl.split(",")[1];
          const kind = file.type.startsWith("image/") ? "image" as const : "file" as const;
          const mimeType = file.type || (file.name.endsWith(".csv") ? "text/csv" : "application/octet-stream");
          const nextFile = {
            id: crypto.randomUUID(),
            kind,
            mimeType,
            base64,
            fileName: file.name,
          };

          if (mimeType === "text/csv") {
            fetch(dataUrl)
              .then(response => response.text())
              .then(textContent => {
                setPendingFiles(prev => [...prev, { ...nextFile, textContent }]);
              })
              .catch(() => {
                setPendingFiles(prev => [...prev, nextFile]);
              });
            return;
          }

          setPendingFiles(prev => [...prev, nextFile]);
        };
        reader.readAsDataURL(file);
      }
    }
  }, []);

  const handleDragEnter = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.types.includes("Files")) {
      dragCountRef.current++;
      setIsDragOver(true);
    }
  }, []);

  const handleDragLeave = useCallback(() => {
    dragCountRef.current--;
    if (dragCountRef.current === 0) setIsDragOver(false);
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    dragCountRef.current = 0;
    setIsDragOver(false);
    addFiles(Array.from(e.dataTransfer.files));
  }, [addFiles]);

  // Use extracted hooks
  const {
    messages,
    settledMessages,
    currentRunMessages,
    sendMessage,
    isLoading,
    stop,
    error,
    retry,
    canRetry,
    getMessageStatus,
    activeToolLabel,
    activeToolCalls,
    runPhase,
  } = usePortmentoChat();

  const scrollAnchor = useScrollAnchor();
  const { containerRef, anchorRef, isAtBottom, handleScroll, scrollToBottom } =
    scrollAnchor;

  // Auto-scroll when messages change or loading state changes
  useAutoScroll(scrollAnchor, [messages.length, isLoading]);

  const containerStyle: CSSProperties = {
    position: "relative",
    display: "flex",
    flexDirection: "column",
    height: "100%",
    backgroundColor: theme.backgroundColor,
    color: theme.textColor,
    fontFamily: theme.fontFamily,
    fontSize: theme.fontSize,
    ...style,
  };

  const messagesContainerStyle: CSSProperties = {
    flex: 1,
    overflowY: "auto",
    scrollbarWidth: "none",
    msOverflowStyle: "none",
    padding: "12px 24px 24px",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    // Disable browser's native scroll anchoring — we manage scroll
    // position ourselves (auto-scroll via MutationObserver, and
    // manual correction in widgets like DataTable expand/collapse).
    overflowAnchor: "none",
  };

  const messagesInnerStyle: CSSProperties = {
    width: "100%",
    maxWidth: "80rem",
    display: "flex",
    flexDirection: "column",
  };

  // Component slots
  const UserMessageComponent = components?.UserMessage;
  const AssistantMessageComponent = components?.AssistantMessage;
  const InputComponent = components?.Input;
  const HeaderComponent = components?.Header;
  const TypingIndicatorComponent = components?.TypingIndicator;

  function renderMessages(msgs: typeof messages, showWidgets: boolean) {
    // Pre-process: for each assistant message, determine which msgIndex already had its
    // non-display tool calls rendered as part of a preceding batch so we don't double-render.
    const batchedToolCallIndices = new Set<number>();

    const elements: ReactElement[] = [];

    for (let msgIndex = 0; msgIndex < msgs.length; msgIndex++) {
      const msg = msgs[msgIndex];

      if (msg.role === "user") {
        const status = getMessageStatus(msg.id);
        // Suppress "Sending…" once the agent has started responding —
        // check both the current slice and currentRunMessages since
        // the reply may be in a different renderMessages() call.
        const hasReply =
          msgs.slice(msgIndex + 1).some((m) => m.role === "assistant") ||
          currentRunMessages.some((m) => m.role === "assistant");
        const showSending = status === "sending" && !hasReply;
        elements.push(
          <div key={msg.id} style={{ display: "flex", flexDirection: "column", gap: "4px", marginTop: "16px" }}>
            {UserMessageComponent ? (
              <UserMessageComponent content={msg.content} />
            ) : (
              <UserBubble content={msg.content} theme={theme} attachments={msg.attachments} />
            )}
            {showSending && (
              <div style={{ fontSize: "12px", opacity: 0.7, alignSelf: "flex-end" }}>Sending…</div>
            )}
            {status === "failed" && (
              <div style={{ fontSize: "12px", opacity: 0.85, alignSelf: "flex-end" }}>Failed to send</div>
            )}
          </div>
        );
        continue;
      }

      // Separate display widgets from non-display tool calls
      const displayWidgets: { tc: PortmentoToolCall; element: ReactElement }[] = [];
      const nonDisplayToolCalls: { id: string; label: string; status: "completed" }[] = [];

      // Find the next user message after this assistant message (for choice selector restoration)
      const nextUserMsg = msgs.slice(msgIndex + 1).find((m) => m.role === "user");
      const followUpContent = nextUserMsg?.content;

      if (showWidgets && msg.toolCalls) {
        for (const tc of msg.toolCalls) {
          const rendered = renderWidget(tc, followUpContent);
          if (rendered) {
            displayWidgets.push({ tc, element: rendered });
          } else if (!tc.function.name.startsWith("display_") && tc.function.name !== "load_skill") {
            nonDisplayToolCalls.push({
              id: tc.id,
              label: tc.function.name
                .replace(/_/g, " ")
                .replace(/\b\w/g, (c) => c.toUpperCase()),
              status: "completed",
            });
          }
        }
      }

      // Batch consecutive tool-call-only assistant messages into one summary.
      // A message is "tool-call-only" if it has non-display tool calls, no text content, and no display widgets.
      const isToolCallOnly = nonDisplayToolCalls.length > 0 && !msg.content && displayWidgets.length === 0;

      if (isToolCallOnly && !batchedToolCallIndices.has(msgIndex)) {
        // Collect all tool-call-only assistant messages until the next user message
        const batchedItems = [...nonDisplayToolCalls];
        batchedToolCallIndices.add(msgIndex);

        let peekIdx = msgIndex + 1;
        while (peekIdx < msgs.length) {
          const peekMsg = msgs[peekIdx];
          // Stop at the next user message — that starts a new interaction
          if (peekMsg.role === "user") break;
          if (peekMsg.role !== "assistant") { peekIdx++; continue; }

          // Check if this next assistant message is also tool-call-only
          const peekNonDisplay: { id: string; label: string; status: "completed" }[] = [];
          let peekHasContent = !!peekMsg.content;
          let peekHasDisplayWidgets = false;

          if (showWidgets && peekMsg.toolCalls) {
            for (const tc of peekMsg.toolCalls) {
              const rendered = renderWidget(tc);
              if (rendered) {
                peekHasDisplayWidgets = true;
              } else if (!tc.function.name.startsWith("display_") && tc.function.name !== "load_skill") {
                peekNonDisplay.push({
                  id: tc.id,
                  label: tc.function.name
                    .replace(/_/g, " ")
                    .replace(/\b\w/g, (c) => c.toUpperCase()),
                  status: "completed",
                });
              }
            }
          }

          if (peekNonDisplay.length > 0 && !peekHasContent && !peekHasDisplayWidgets) {
            batchedItems.push(...peekNonDisplay);
            batchedToolCallIndices.add(peekIdx);
            peekIdx++;
          } else {
            break;
          }
        }

        elements.push(
          <div key={msg.id} style={{ marginTop: "16px" }}>
            <ToolCallSummary items={batchedItems} />
          </div>
        );
        continue;
      }

      // Skip if this message's tool calls were already batched
      if (batchedToolCallIndices.has(msgIndex)) continue;

      // ── TODO: Chronological content/widget interleaving ──────────────────
      //
      // PROBLEM:
      // CopilotKit concatenates ALL text from a single agent run into one
      // msg.content string and puts tool calls in a separate msg.toolCalls
      // array. This loses the chronological interleaving. The LLM produces:
      //
      //   1. TEXT  "Here are the undelivered consignments"
      //   2. TOOL  display_data_table(...)
      //   3. TEXT  "There are 25 results. If you want, I can [check...](...)"
      //
      // But we receive:
      //   msg.content = "Here are the undelivered consignments\n\nThere are 25..."
      //   msg.toolCalls = [display_data_table]
      //
      // So all text renders above the table, and the table sinks to the bottom.
      //
      // CURRENT WORKAROUND:
      // Split msg.content on double-newlines. First paragraph renders before
      // widgets, remaining paragraphs render after. Works for the common
      // "intro → widget → follow-up" pattern but is fragile for edge cases
      // (e.g. multi-paragraph intros, multiple widgets).
      //
      // PROPER FIX:
      // Capture the chronological order from SSE subscriber events in
      // useRunPhase.ts. The subscriber already receives events in order:
      //   - onTextMessageContentEvent({ textMessageBuffer }) — text accumulates
      //   - onToolCallStartEvent({ event }) — tool call begins (has toolCallId, toolCallName)
      //   - onToolCallEndEvent(...)
      //   - onTextMessageContentEvent(...) — more text after tool call
      //
      // Implementation plan:
      //   1. In useRunPhase, add a `runContentParts` ref that tracks ordered parts:
      //      type RunContentPart =
      //        | { type: "text"; content: string }
      //        | { type: "tool_call"; id: string; name: string };
      //
      //   2. On onTextMessageContentEvent: diff textMessageBuffer against previous
      //      length (track in a ref). If last part is "text", append delta to it.
      //      Otherwise push a new text part.
      //
      //   3. On onToolCallStartEvent (for display_* tools): push a tool_call part.
      //      (Non-display tool calls already return early, so add the push BEFORE
      //      the early return, or handle separately.)
      //
      //   4. On onRunStartedEvent: reset parts and buffer length refs.
      //
      //   5. On onRunFinishedEvent: snapshot parts into a persistent Map keyed by
      //      tool call IDs (so we can look them up from settled messages later).
      //      Expose via return value, e.g. `getRunPartsForToolCall(id) → RunContentPart[]`.
      //
      //   6. In PortmentoChat renderMessages: when a message has display tool calls,
      //      look up parts via any of its tool call IDs. If found, render parts in
      //      order (text → bubble, tool_call → widget lookup). Fall back to the
      //      paragraph-split heuristic if no parts data is available (e.g. page
      //      reload, messages from before this session).
      //
      // KEY CONSIDERATIONS:
      //   - textMessageBuffer is cumulative across the run, so track previous
      //     length in a ref and slice to get the delta for each event.
      //   - Tool call args aren't available via subscriber (only start/end),
      //     but we only need the ID + name to match against msg.toolCalls which
      //     has the full args.
      //   - Parts map must persist across runs (useRef<Map>), not useState,
      //     to avoid re-renders and to survive across multiple user messages.
      //   - The direct-fetch path (sendMessageDirect in usePortmentoChat.ts)
      //     processes SSE events itself — it should build parts the same way.
      // ────────────────────────────────────────────────────────────────────────
      const hasWidgets = displayWidgets.length > 0;
      const paragraphs = msg.content ? msg.content.split(/\n\n+/) : [];
      const shouldSplit = hasWidgets && paragraphs.length > 1;
      const beforeText = shouldSplit ? paragraphs[0] : msg.content;
      const afterText = shouldSplit ? paragraphs.slice(1).join("\n\n") : null;

      const renderBubble = (text: string, key?: string) =>
        AssistantMessageComponent ? (
          <AssistantMessageComponent key={key} content={text} isLoading={false} />
        ) : (
          <AssistantBubble key={key} content={text} theme={theme} isLoading={false} onPromptClick={handlePromptClick} />
        );

      elements.push(
        <div key={msg.id} style={{ marginTop: "16px" }}>
          {nonDisplayToolCalls.length > 0 && (
            <ToolCallSummary items={nonDisplayToolCalls} />
          )}
          {beforeText && renderBubble(beforeText, `${msg.id}-before`)}
          {displayWidgets.map(({ tc, element }) => (
            <div key={tc.id} style={{ marginBottom: "8px" }}>{element}</div>
          ))}
          {afterText && renderBubble(afterText, `${msg.id}-after`)}
        </div>
      );
    }

    return elements;
  }

  return (
    <div
      className={className}
      style={containerStyle}
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >
      <style>{`
        .portmento-messages::-webkit-scrollbar { display: none; }
        @keyframes portmento-spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        @keyframes portmento-pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.4; } }
        @keyframes portmento-shimmer { from { background-position: 200% 0; } to { background-position: -200% 0; } }
      `}</style>

      {isDragOver && (
        <div style={{
          position: "absolute",
          inset: 0,
          background: "rgba(78, 86, 106, 0.08)",
          border: `2px dashed ${theme.primaryColor}`,
          borderRadius: "inherit",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          zIndex: 10,
          pointerEvents: "none",
        }}>
          <span style={{ fontSize: "14px", color: theme.primaryColor, fontWeight: 500 }}>
            Drop file to attach
          </span>
        </div>
      )}

      {HeaderComponent && <HeaderComponent />}

      <div
        ref={containerRef as RefObject<HTMLDivElement>}
        className="portmento-messages"
        style={messagesContainerStyle}
        onScroll={handleScroll}
      >
        <div style={messagesInnerStyle}>
          {error && (
            <div
              style={{
                marginBottom: "12px",
                padding: "10px 12px",
                borderRadius: "8px",
                border: "1px solid rgba(0,0,0,0.12)",
                background: "rgba(255,255,255,0.06)",
                display: "flex",
                gap: "10px",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <div style={{ lineHeight: 1.3 }}>
                <div style={{ fontWeight: 600, marginBottom: "2px" }}>
                  Send failed
                </div>
                <div style={{ fontSize: "12px", opacity: 0.9 }}>{error}</div>
              </div>
              <div
                style={{ display: "flex", gap: "8px", alignItems: "center" }}
              >
                {canRetry && (
                  <button
                    type="button"
                    onClick={retry}
                    disabled={isLoading}
                    style={{
                      padding: "6px 10px",
                      borderRadius: "6px",
                      cursor: isLoading ? "not-allowed" : "pointer",
                    }}
                  >
                    Retry
                  </button>
                )}
              </div>
            </div>
          )}

          {renderMessages(settledMessages, true)}

          {isLoading && runPhase !== "text_stream" && runPhase !== "idle" && activeToolCalls.length > 0 && (
            <ToolCallSummary items={activeToolCalls} defaultOpen />
          )}

          {isLoading && runPhase === "awaiting_text" && (
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              {TypingIndicatorComponent ? (
                <TypingIndicatorComponent />
              ) : (
                <TypingIndicator theme={theme} label={activeToolLabel} />
              )}
            </div>
          )}

          {renderMessages(
            currentRunMessages,
            runPhase === "idle" || runPhase === "text_stream",
          )}

          {!isAtBottom && (
            <button
              type="button"
              onClick={() => scrollToBottom()}
              style={{
                alignSelf: "center",
                marginTop: "8px",
                padding: "6px 10px",
                borderRadius: "999px",
                cursor: "pointer",
                fontSize: "12px",
              }}
            >
              Jump to latest
            </button>
          )}

          <div ref={anchorRef as RefObject<HTMLDivElement>} />
        </div>
      </div>

      <div style={{ width: "100%", maxWidth: "80rem", margin: "0 auto" }}>
        {messages.length === 0 && (
          <StarterPrompts
            prompts={STARTER_PROMPTS}
            onSelect={(prompt) => sendMessage(prompt)}
            style={{ paddingLeft: "16px", paddingRight: "16px" }}
          />
        )}
        {InputComponent ? (
          <InputComponent onSubmit={sendMessage} isLoading={isLoading} />
        ) : (
          <Input
            onSubmit={(text) => {
              const attachments = pendingFiles.map(({ id: _id, textContent: _textContent, ...a }) => a);
              const csvPrefix = pendingFiles
                .filter(file => file.mimeType === "text/csv" && file.textContent)
                .map(file => `[File: ${file.fileName}]\n${file.textContent}`)
                .join("\n\n");
              const backendText = csvPrefix ? `${csvPrefix}\n\n${text}`.trim() : text;
              setPendingFiles([]);
              sendMessage(text, attachments.length ? attachments : undefined, backendText);
            }}
            onStop={stop}
            isLoading={isLoading}
            theme={theme}
            placeholder={messages.length === 0 ? "Hey, how can I help you today?" : "Ask anything..."}
            pendingFiles={pendingFiles}
            onRemoveFile={(id) => setPendingFiles(prev => prev.filter(f => f.id !== id))}
            externalValue={promptValue}
            onExternalValueConsumed={handlePromptConsumed}
          />
        )}
        <p
          style={{
            textAlign: "center",
            fontSize: "11px",
            color: "#b0b0b0",
            margin: "2px 0 4px",
            fontFamily: theme.fontFamily,
          }}
        >
          chat powered by portmento
        </p>
      </div>
    </div>
  );
}

export function PortmentoChat({ fallback, ...props }: PortmentoChatProps) {
  return (
    <ChatErrorBoundary fallback={fallback}>
      <PortmentoChatInner {...props} />
    </ChatErrorBoundary>
  );
}
