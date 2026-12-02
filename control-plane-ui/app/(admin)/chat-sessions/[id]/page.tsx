import { notFound } from "next/navigation";
import { getSession } from "@/lib/actions/chat-sessions";
import type { SessionRun, SessionMessage } from "@/lib/actions/chat-sessions";
import { PageHeader, PageContainer } from "@/components/layout/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { DefinitionList } from "@/components/shared/definition-list";
import { JsonViewer } from "@/components/shared/json-viewer";
import { formatDateTime, truncate } from "@/lib/utils";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { AlertCircle, Bot, ChevronDown, ExternalLink, User, Wrench } from "lucide-react";
import { cn } from "@/lib/utils";
import { ToolResult } from "./_components/tool-result";
import Link from "next/link";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function SessionDetailPage({ params }: Props) {
  const { id } = await params;
  const session = await getSession(id);
  if (!session) notFound();

  const totalInputTokens = session.runs.reduce(
    (sum, r) => sum + (r.metrics?.input_tokens ?? 0),
    0
  );
  const totalOutputTokens = session.runs.reduce(
    (sum, r) => sum + (r.metrics?.output_tokens ?? 0),
    0
  );
  const totalCachedTokens = session.runs.reduce(
    (sum, r) => sum + (r.metrics?.cache_read_tokens ?? 0),
    0
  );
  const totalDuration = session.runs.reduce(
    (sum, r) => sum + (r.metrics?.duration ?? 0),
    0
  );
  const cachePercent = totalInputTokens > 0
    ? Math.round((totalCachedTokens / totalInputTokens) * 100)
    : 0;

  const definitionItems = [
    {
      term: "Session ID",
      description: (
        <Tooltip>
          <TooltipTrigger asChild>
            <code className="code-token cursor-help truncate block max-w-full">
              {truncate(session.sessionId, 16)}
            </code>
          </TooltipTrigger>
          <TooltipContent>
            <code className="font-mono text-xs">{session.sessionId}</code>
          </TooltipContent>
        </Tooltip>
      ),
    },
    { term: "Type", description: <Badge variant="secondary">{session.sessionType}</Badge> },
    {
      term: "Agent",
      description: session.agentNanoId ? (
        <Link
          href={`/agents/${session.agentNanoId}`}
          className="flex items-center gap-1 text-primary hover:underline"
        >
          {session.agentName ?? session.agentNanoId}
          <ExternalLink className="h-3 w-3" />
        </Link>
      ) : session.agentId ? (
        <code className="code-token">{session.agentId}</code>
      ) : "—",
    },
    {
      term: "End User",
      description: session.endUserNanoId ? (
        <Link
          href={`/client/end-users`}
          className="flex items-center gap-1 text-primary hover:underline"
        >
          {session.endUserName ?? session.endUserEmail ?? session.endUserNanoId}
          <ExternalLink className="h-3 w-3" />
        </Link>
      ) : session.userId ? (
        <span>{session.userId}</span>
      ) : "—",
    },
    {
      term: "Model",
      description: session.model ? (
        <div className="flex flex-col gap-0.5">
          <code className="code-token-xs">{session.model}</code>
          {session.modelProvider && (
            <span className="text-muted-foreground text-xs">{session.modelProvider}</span>
          )}
        </div>
      ) : "—",
    },
    { term: "Turns", description: session.runs.length.toString() },
    {
      term: "Input Tokens",
      description: totalInputTokens ? (
        <div className="flex flex-col gap-0.5">
          <span>{totalInputTokens.toLocaleString()}</span>
          {totalCachedTokens > 0 && (
            <span className="text-xs text-muted-foreground">
              {totalCachedTokens.toLocaleString()} cached ({cachePercent}%)
            </span>
          )}
        </div>
      ) : "—",
    },
    {
      term: "Output Tokens",
      description: totalOutputTokens ? totalOutputTokens.toLocaleString() : "—",
    },
    {
      term: "Total Duration",
      description: totalDuration ? `${totalDuration.toFixed(2)}s` : "—",
    },
    {
      term: "Created",
      description: formatDateTime(new Date(session.createdAt * 1000)),
    },
    {
      term: "Updated",
      description: session.updatedAt
        ? formatDateTime(new Date(session.updatedAt * 1000))
        : "—",
    },
  ];

  // Collect system prompt from first run's messages
  const systemPrompt = session.runs[0]?.messages.find(
    (m) => m.role === "system"
  )?.content;

  return (
    <PageContainer>
      <PageHeader
        title="Session"
        breadcrumbs={[
          { label: "Chat Sessions", href: "/chat-sessions" },
          { label: truncate(session.sessionId, 8) },
        ]}
      />

      <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
        {/* Left: metadata */}
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Details</CardTitle>
            </CardHeader>
            <CardContent>
              <DefinitionList items={definitionItems} />
            </CardContent>
          </Card>

          {systemPrompt && (
            <Card>
              <CardHeader>
                <CardTitle>System Prompt</CardTitle>
              </CardHeader>
              <CardContent>
                <Collapsible>
                  <CollapsibleTrigger className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors">
                    <ChevronDown className="h-3 w-3" />
                    Show prompt
                  </CollapsibleTrigger>
                  <CollapsibleContent>
                    <pre className="mt-2 rounded-md bg-muted/50 p-3 font-mono text-xs whitespace-pre-wrap border max-h-64 overflow-y-auto">
                      {systemPrompt}
                    </pre>
                  </CollapsibleContent>
                </Collapsible>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Right: conversation */}
        <div className="space-y-6">
          {session.runs.map((run, idx) => (
            <RunCard key={run.run_id} run={run} turnNumber={idx + 1} />
          ))}
        </div>
      </div>
    </PageContainer>
  );
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function msgTime(ts?: number) {
  if (!ts) return null;
  return new Date(ts * 1000).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

function fmtDuration(seconds: number) {
  return seconds < 1 ? `${(seconds * 1000).toFixed(0)}ms` : `${seconds.toFixed(2)}s`;
}

// ── RunCard ──────────────────────────────────────────────────────────────────

function RunCard({ run, turnNumber }: { run: SessionRun; turnNumber: number }) {
  const statusVariant =
    run.status === "COMPLETED"
      ? "success"
      : run.status === "FAILED" || run.status === "ERROR"
      ? "error"
      : "warning";

  // Build tool_call_id → duration map from run.tools
  const toolDurations = new Map<string, number>();
  for (const t of run.tools ?? []) {
    if (t.tool_call_id && t.metrics?.duration != null) {
      toolDurations.set(t.tool_call_id, t.metrics.duration);
    }
  }

  const chatMessages = run.messages.filter((m) => m.role !== "system");

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Turn {turnNumber}
            </CardTitle>
            <Badge variant={statusVariant} className="text-xs">
              {run.status}
            </Badge>
          </div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <code className="code-token-xs">{run.model}</code>
            {run.metrics?.input_tokens != null && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <span className="cursor-help">
                    ↑{run.metrics.input_tokens.toLocaleString()}
                    {run.metrics.cache_read_tokens ? (
                      <span className="text-green-600 ml-0.5">
                        ({Math.round((run.metrics.cache_read_tokens / run.metrics.input_tokens) * 100)}% cached)
                      </span>
                    ) : null}
                  </span>
                </TooltipTrigger>
                <TooltipContent>
                  <div className="text-xs space-y-0.5">
                    <div>Input: {run.metrics.input_tokens.toLocaleString()}</div>
                    {run.metrics.cache_read_tokens ? (
                      <div>Cached: {run.metrics.cache_read_tokens.toLocaleString()}</div>
                    ) : null}
                    {run.metrics.output_tokens ? (
                      <div>Output: {run.metrics.output_tokens.toLocaleString()}</div>
                    ) : null}
                  </div>
                </TooltipContent>
              </Tooltip>
            )}
            {run.metrics?.output_tokens != null && (
              <span>↓{run.metrics.output_tokens.toLocaleString()}</span>
            )}
            {run.metrics?.duration && (
              <span>{fmtDuration(run.metrics.duration)}</span>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {chatMessages.map((msg) => (
          <MessageBubble key={msg.id} message={msg} toolDurations={toolDurations} />
        ))}
      </CardContent>
    </Card>
  );
}

// ── MessageBubble ────────────────────────────────────────────────────────────

function MessageBubble({
  message,
  toolDurations,
}: {
  message: SessionMessage;
  toolDurations: Map<string, number>;
}) {
  if (message.role === "user") {
    return (
      <div className="flex justify-end">
        <div className="flex items-start gap-2 max-w-[85%]">
          <div className="space-y-1 text-right">
            {message.created_at && (
              <p className="text-xs text-muted-foreground">{msgTime(message.created_at)}</p>
            )}
            <div className="rounded-2xl rounded-tr-sm bg-primary px-4 py-2.5 text-sm text-primary-foreground">
              {message.content}
            </div>
          </div>
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary/10 mt-5">
            <User className="h-3.5 w-3.5 text-primary" />
          </div>
        </div>
      </div>
    );
  }

  if (message.role === "assistant") {
    // Tool-calling step (no text content, just tool_calls)
    if (!message.content && message.tool_calls?.length) {
      return (
        <div className="flex items-start gap-2">
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-muted mt-0.5">
            <Bot className="h-3.5 w-3.5 text-muted-foreground" />
          </div>
          <div className="space-y-1">
            {message.tool_calls.map((tc) => (
              <div
                key={tc.id}
                className="flex items-center gap-1.5 rounded-md bg-muted/50 border px-3 py-1.5 text-xs text-muted-foreground"
              >
                <Wrench className="h-3 w-3" />
                <span>Calling</span>
                <code className="font-mono font-medium text-foreground">
                  {tc.function.name}
                </code>
              </div>
            ))}
          </div>
        </div>
      );
    }

    // Final assistant response
    if (message.content) {
      return (
        <div className="flex items-start gap-2">
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-muted mt-5">
            <Bot className="h-3.5 w-3.5 text-muted-foreground" />
          </div>
          <div className="space-y-1">
            {message.created_at && (
              <p className="text-xs text-muted-foreground">{msgTime(message.created_at)}</p>
            )}
            <div className="rounded-2xl rounded-tl-sm bg-muted px-4 py-2.5 text-sm max-w-[85%]">
              {message.content}
              <div className="mt-1.5 flex gap-3 text-xs text-muted-foreground border-t pt-1.5">
                {message.metrics?.input_tokens && (
                  <span>↑ {message.metrics.input_tokens}</span>
                )}
                {message.metrics?.output_tokens && (
                  <span>↓ {message.metrics.output_tokens}</span>
                )}
                {message.metrics?.time_to_first_token && (
                  <span>TTFT {fmtDuration(message.metrics.time_to_first_token)}</span>
                )}
              </div>
            </div>
          </div>
        </div>
      );
    }

    return null;
  }

  if (message.role === "tool") {
    const isError = message.tool_call_error;
    const duration = message.tool_call_id ? toolDurations.get(message.tool_call_id) : undefined;
    return (
      <div className="ml-9">
        <Collapsible>
          <CollapsibleTrigger className="w-full">
            <div
              className={cn(
                "flex items-center gap-2 rounded-md border px-3 py-2 text-xs transition-colors hover:bg-muted/50",
                isError ? "border-red-200 bg-red-50 text-red-700" : "bg-muted/30 text-muted-foreground"
              )}
            >
              {isError ? (
                <AlertCircle className="h-3 w-3 shrink-0" />
              ) : (
                <Wrench className="h-3 w-3 shrink-0" />
              )}
              <code className="font-mono font-medium text-foreground">
                {message.tool_name}
              </code>
              <span>{isError ? "errored" : "returned"}</span>
              <div className="ml-auto flex items-center gap-2">
                {duration != null && (
                  <span className="text-muted-foreground">{fmtDuration(duration)}</span>
                )}
                {message.created_at && (
                  <span className="text-muted-foreground">{msgTime(message.created_at)}</span>
                )}
                <ChevronDown className="h-3 w-3" />
              </div>
            </div>
          </CollapsibleTrigger>
          <CollapsibleContent>
            <div className="mt-1 rounded-md border bg-muted/30 p-2 text-xs">
              {message.tool_args && Object.keys(message.tool_args).length > 0 && (
                <div className="mb-2">
                  <p className="mb-1 font-medium text-muted-foreground">Args</p>
                  <JsonViewer data={message.tool_args} maxHeight="200px" />
                </div>
              )}
              <p className="mb-1 font-medium text-muted-foreground">Result</p>
              <ToolResult content={message.content ?? ""} isError={!!isError} />
            </div>
          </CollapsibleContent>
        </Collapsible>
      </div>
    );
  }

  return null;
}
