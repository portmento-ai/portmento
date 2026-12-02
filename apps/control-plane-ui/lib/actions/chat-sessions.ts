"use server";

import { db } from "@/lib/db";

export async function getSessions() {
  const sessions = await db.agentSession.findMany({
    orderBy: { createdAt: "desc" },
    take: 200,
  });

  return sessions.map((s) => {
    const runs = (s.runs as SessionRun[] | null) ?? [];
    return {
      sessionId: s.sessionId,
      sessionType: s.sessionType,
      agentId: s.agentId,
      userId: s.userId,
      runCount: runs.length,
      lastModel: runs.at(-1)?.model ?? null,
      lastStatus: runs.at(-1)?.status ?? null,
      createdAt: Number(s.createdAt),
      updatedAt: s.updatedAt ? Number(s.updatedAt) : null,
    };
  });
}

export async function getSession(sessionId: string) {
  const [session, meta] = await Promise.all([
    db.agentSession.findUnique({ where: { sessionId } }),
    db.agentSessionMetadata.findUnique({
      where: { sessionId },
      include: {
        agent: { select: { nano_id: true, name: true } },
        endUser: { select: { nano_id: true, email: true, full_name: true } },
      },
    }),
  ]);
  if (!session) return null;
  return {
    sessionId: session.sessionId,
    sessionType: session.sessionType,
    agentId: session.agentId,
    teamId: session.teamId,
    workflowId: session.workflowId,
    userId: session.userId,
    runs: (session.runs as SessionRun[] | null) ?? [],
    metadata: session.metadata,
    summary: session.summary,
    createdAt: Number(session.createdAt),
    updatedAt: session.updatedAt ? Number(session.updatedAt) : null,
    // from agent_sessions_metadata
    agentName: meta?.agent.name ?? null,
    agentNanoId: meta?.agent.nano_id ?? null,
    endUserEmail: meta?.endUser.email ?? null,
    endUserName: meta?.endUser.full_name ?? null,
    endUserNanoId: meta?.endUser.nano_id ?? null,
    model: meta?.model ?? null,
    modelProvider: meta?.modelProvider ?? null,
    metaCreatedAt: meta?.createdAt ?? null,
  };
}

// ── Types ────────────────────────────────────────────────────────────────────

export interface SessionMessage {
  id: string;
  role: "system" | "user" | "assistant" | "tool";
  content?: string;
  tool_name?: string;
  tool_call_id?: string;
  tool_call_error?: boolean;
  tool_args?: Record<string, unknown>;
  tool_calls?: {
    id: string;
    type: string;
    function: { name: string; arguments: string };
  }[];
  metrics?: {
    input_tokens?: number;
    output_tokens?: number;
    total_tokens?: number;
    time_to_first_token?: number;
  };
  created_at?: number;
  from_history?: boolean;
}

export interface SessionToolCall {
  tool_call_id: string;
  tool_name: string;
  tool_call_error: boolean;
  tool_args?: Record<string, unknown>;
  result?: unknown;
  metrics?: { duration?: number };
  created_at?: number;
}

export interface SessionRunMetrics {
  duration?: number;
  input_tokens?: number;
  output_tokens?: number;
  total_tokens?: number;
  cache_read_tokens?: number;
  time_to_first_token?: number;
}

export interface SessionRun {
  run_id: string;
  session_id: string;
  agent_id: string;
  status: string;
  model: string;
  model_provider: string;
  input: { input_content: string };
  content?: string;
  messages: SessionMessage[];
  tools?: SessionToolCall[];
  metrics?: SessionRunMetrics;
  created_at: number;
}
