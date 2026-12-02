"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { AgentSubscriber } from "@ag-ui/client";
import type { useAgent } from "@copilotkit/react-core/v2";
import type { PortmentoRunPhase, ToolCallProgressItem } from "../types.js";

type Agent = NonNullable<ReturnType<typeof useAgent>["agent"]>;

function getToolCallId(event: Record<string, unknown>, fallbackLabel: string): string {
  const candidate = event.toolCallId ?? event.tool_call_id ?? event.id;
  if (typeof candidate === "string" && candidate.length > 0) return candidate;
  return `${fallbackLabel}-${crypto.randomUUID()}`;
}

function getToolCallLabel(event: Record<string, unknown>, fallbackName: string): string {
  if (typeof event.toolCallRunningLabel === "string" && event.toolCallRunningLabel.length > 0) {
    return event.toolCallRunningLabel;
  }
  if (typeof event.label === "string" && event.label.length > 0) {
    return event.label;
  }
  return fallbackName;
}

const debug = (msg: string, payload?: Record<string, unknown>) =>
  console.debug("[useRunPhase]", msg, payload ?? {});

export type ActiveDisplayTool = {
  id: string;
  name: string;
};

export type UseRunPhaseReturn = {
  runPhase: PortmentoRunPhase;
  activeToolCalls: ToolCallProgressItem[];
  activeToolLabel: string | null;
  activeDisplayTools: ActiveDisplayTool[];
  runStartAssistantCount: number;
  /** Force transition to text_stream — used by the fallback content-detection effect */
  forceTextStream: () => void;
};

export function useRunPhase(
  agent: Agent | null | undefined,
  agentRef: React.RefObject<Agent | null | undefined>
): UseRunPhaseReturn {
  const [runPhase, setRunPhase] = useState<PortmentoRunPhase>("idle");
  const [activeToolCalls, setActiveToolCalls] = useState<ToolCallProgressItem[]>([]);
  const [activeToolLabel, setActiveToolLabel] = useState<string | null>(null);
  const [activeDisplayTools, setActiveDisplayTools] = useState<ActiveDisplayTool[]>([]);
  const [runStartAssistantCount, setRunStartAssistantCount] = useState(0);

  const forceTextStream = useCallback(() => {
    setRunPhase("text_stream");
    setActiveToolLabel(null);
  }, []);

  useEffect(() => {
    if (!agent) return;

    const subscriber: AgentSubscriber = {
      onRunStartedEvent() {
        const count = (agentRef.current?.messages ?? []).filter(m => m.role === "assistant").length;
        debug("onRunStartedEvent", { assistantMessages: count });
        setRunStartAssistantCount(count);
        setActiveToolCalls([]);
        setActiveToolLabel(null);
        setActiveDisplayTools([]);
        setRunPhase("awaiting_text");
      },

      onToolCallStartEvent({ event }) {
        const extra = event as Record<string, unknown>;
        const name = typeof event.toolCallName === "string" ? event.toolCallName : "Tool";
        debug("onToolCallStartEvent", { toolCallName: name });
        if (name.startsWith("display_")) {
          const id = getToolCallId(extra, name);
          debug("display tool START tracked", { id, name });
          setActiveDisplayTools(prev =>
            prev.some(t => t.id === id) ? prev : [...prev, { id, name }]
          );
          return;
        }
        if (name === "load_skill") return;
        const label = getToolCallLabel(extra, name);
        const id = getToolCallId(extra, label);
        setActiveToolCalls(prev => {
          const idx = prev.findIndex(item => item.id === id);
          if (idx >= 0) {
            return prev.map<ToolCallProgressItem>((item, i) =>
              i === idx ? { ...item, name, label, status: "running" } : item
            );
          }
          return [...prev, { id, name, label, status: "running" }];
        });
        setActiveToolLabel(label);
        setRunPhase("tool_progress");
      },

      onToolCallEndEvent({ event, toolCallName }) {
        const extra = event as Record<string, unknown>;
        const name = typeof toolCallName === "string" && toolCallName.length > 0 ? toolCallName : "Tool";
        debug("onToolCallEndEvent", { toolCallName: name });
        if (name.startsWith("display_")) {
          const id = getToolCallId(extra, name);
          debug("display tool END tracked", { id, name });
          setActiveDisplayTools(prev => prev.filter(t => t.id !== id));
          return;
        }
        if (name === "load_skill") return;
        const label = getToolCallLabel(extra, name);
        const id = getToolCallId(extra, label);
        setActiveToolCalls(prev => {
          const next: ToolCallProgressItem[] = prev.some(item => item.id === id)
            ? prev.map<ToolCallProgressItem>(item =>
                item.id === id ? { ...item, name, label, status: "completed" } : item
              )
            : [...prev, { id, name, label, status: "completed" }];
          const lastRunning = [...next].reverse().find(item => item.status === "running");
          setActiveToolLabel(lastRunning?.label ?? null);
          return next;
        });
        setRunPhase("awaiting_text");
      },

      onTextMessageStartEvent() {
        debug("onTextMessageStartEvent");
        setRunPhase("text_stream");
        setActiveToolLabel(null);
      },

      onTextMessageContentEvent({ textMessageBuffer }) {
        if (textMessageBuffer.length === 0) return;
        setRunPhase("text_stream");
        setActiveToolLabel(null);
      },

      onRunFinishedEvent() {
        debug("onRunFinishedEvent");
        setRunPhase("idle");
        setActiveToolCalls([]);
        setActiveToolLabel(null);
        setActiveDisplayTools([]);
      },

      onRunErrorEvent() {
        debug("onRunErrorEvent");
        setRunPhase("idle");
        setActiveToolCalls([]);
        setActiveToolLabel(null);
        setActiveDisplayTools([]);
      },
    };

    const subscription = agent.subscribe(subscriber);
    return () => subscription.unsubscribe();
  }, [agent, agentRef]);

  return { runPhase, activeToolCalls, activeToolLabel, activeDisplayTools, runStartAssistantCount, forceTextStream };
}
