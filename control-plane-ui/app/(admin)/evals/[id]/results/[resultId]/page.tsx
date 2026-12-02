import { notFound } from "next/navigation";
import { Construction, RotateCcw } from "lucide-react";
import { getScenarioResult, getReviewLog } from "@/lib/actions/eval-runs";
import { getCurrentUserNanoId } from "@/lib/auth";
import { PageHeader, PageContainer } from "@/components/layout/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { DefinitionList } from "@/components/shared/definition-list";
import { JsonViewer } from "@/components/shared/json-viewer";
import { VerdictBadge, ReviewStatusBadge } from "@/components/shared/eval-badges";
import { ReviewPanel } from "./_components/review-panel";
import { formatDateTime, cn } from "@/lib/utils";

interface ScenarioResultPageProps {
  params: Promise<{ id: string; resultId: string }>;
}

export default async function ScenarioResultDetailPage({ params }: ScenarioResultPageProps) {
  const { id, resultId } = await params;

  const [result, reviewLog, reviewerUserNanoId] = await Promise.all([
    getScenarioResult(resultId),
    getReviewLog(resultId),
    getCurrentUserNanoId(),
  ]);

  if (!result) notFound();

  const executionItems = [
    { term: "Verdict", description: <VerdictBadge verdict={result.verdict} /> },
    { term: "Review status", description: <ReviewStatusBadge status={result.reviewStatus} /> },
    { term: "Input type", description: <Badge variant="outline" className="capitalize">{result.inputType.replace("_", "-")}</Badge> },
    { term: "Persona", description: result.persona ?? "—" },
    { term: "Latency", description: result.latencyMs != null ? <span className={cn(result.latencyMs > 5000 ? "text-red-500" : result.latencyMs > 2000 ? "text-amber-500" : "")}>{result.latencyMs}ms</span> : "—" },
    { term: "Tool errors", description: result.toolErrors > 0 ? <span className="text-red-500 font-medium">{result.toolErrors}</span> : "0" },
    { term: "Tokens used", description: result.tokensUsed != null ? result.tokensUsed.toLocaleString() : "—" },
    { term: "Cost", description: result.costCents != null ? `$${(result.costCents / 100).toFixed(4)}` : "—" },
    { term: "Trace ID", description: result.traceId ? <code className="text-xs">{result.traceId}</code> : "—" },
    { term: "Started", description: result.startedAt ? formatDateTime(result.startedAt) : "—" },
    { term: "Finished", description: result.finishedAt ? formatDateTime(result.finishedAt) : "—" },
  ];

  const snapshotItems = [
    { term: "Scenario", description: <a href={`/scenarios/${result.scenarioNanoId}`} className="text-primary hover:underline">{result.scenarioName}</a> },
    { term: "Version", description: `v${result.scenarioVersion}` },
    { term: "Persona", description: result.persona ?? "—" },
    { term: "Input type", description: <Badge variant="outline" className="capitalize">{result.inputType.replace("_", "-")}</Badge> },
  ];

  const expectedTools = (result as { expectedTools?: string[] }).expectedTools;
  const actualTools = Array.isArray(result.actualToolsCalled)
    ? (result.actualToolsCalled as Array<{ tool_name?: string; toolName?: string }>)
    : [];

  return (
    <PageContainer>
      <PageHeader
        title={result.scenarioName}
        breadcrumbs={[
          { label: "Eval Runs", href: "/evals" },
          { label: "Run", href: `/evals/${id}` },
          { label: result.scenarioName },
        ]}
        actions={
          <Button variant="outline" size="sm" disabled title="Replay coming soon">
            <RotateCcw className="h-3.5 w-3.5 mr-1.5" />
            Replay
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_320px]">
        {/* Left column */}
        <div className="space-y-6 min-w-0">

          {/* Scenario definition snapshot */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Scenario snapshot</CardTitle>
            </CardHeader>
            <CardContent>
              <DefinitionList items={snapshotItems} />
            </CardContent>
          </Card>

          {/* Execution details */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Execution</CardTitle>
            </CardHeader>
            <CardContent>
              <DefinitionList items={executionItems} />
            </CardContent>
          </Card>

          {/* Error banner */}
          {(result.errorCode || result.errorMessage) && (
            <div className="rounded-lg border border-red-200 bg-red-50 p-4">
              <p className="text-sm font-medium text-red-800">
                {result.errorCode ?? "Error"}
              </p>
              {result.errorMessage && (
                <p className="mt-1 text-sm text-red-700">{result.errorMessage}</p>
              )}
            </div>
          )}

          {/* Conversation transcript */}
          {result.conversationTranscript && (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium">Conversation transcript</CardTitle>
              </CardHeader>
              <CardContent>
                <ConversationView transcript={result.conversationTranscript} />
              </CardContent>
            </Card>
          )}

          {/* Final response */}
          {result.finalResponse && (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium">Final response</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="rounded-md bg-muted/50 border p-4">
                  <p className="text-sm whitespace-pre-wrap">{result.finalResponse}</p>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Tool calls */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Tool calls</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Expected vs actual summary */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-muted-foreground mb-2">Expected</p>
                  {expectedTools && expectedTools.length > 0 ? (
                    <div className="flex flex-wrap gap-1">
                      {expectedTools.map((t) => (
                        <Badge key={t} variant="outline" className="text-xs">{t}</Badge>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-muted-foreground">None specified</p>
                  )}
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-2">Actual ({actualTools.length})</p>
                  {actualTools.length > 0 ? (
                    <div className="flex flex-wrap gap-1">
                      {actualTools.map((t, i) => (
                        <Badge key={i} variant="secondary" className="text-xs">
                          {t.tool_name ?? t.toolName ?? "unknown"}
                        </Badge>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-muted-foreground">None called</p>
                  )}
                </div>
              </div>

              <Separator />

              {/* Raw invocations */}
              <div>
                <p className="text-xs text-muted-foreground mb-2">Raw invocations</p>
                {result.actualToolsCalled ? (
                  <JsonViewer data={result.actualToolsCalled} maxHeight="300px" />
                ) : (
                  <p className="text-xs text-muted-foreground">No tool calls recorded</p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Compare with previous - stub */}
          <div className="flex flex-col items-center justify-center rounded-lg border border-dashed p-10 text-center">
            <Construction className="h-6 w-6 text-muted-foreground mb-2" />
            <p className="text-sm font-medium">Compare with previous result</p>
            <p className="text-xs text-muted-foreground mt-1">Side-by-side diff coming soon.</p>
          </div>
        </div>

        {/* Right column — review */}
        <div className="space-y-4">
          <ReviewPanel
            result={result}
            reviewLog={reviewLog}
            reviewerUserNanoId={reviewerUserNanoId}
          />
        </div>
      </div>
    </PageContainer>
  );
}

// ── Conversation View ─────────────────────────────────────────────────────────

function ConversationView({ transcript }: { transcript: unknown }) {
  const messages = Array.isArray(transcript) ? transcript : null;

  if (!messages) {
    return <JsonViewer data={transcript} maxHeight="400px" />;
  }

  return (
    <div className="space-y-3">
      {messages.map((msg: unknown, i: number) => {
        const m = msg as { role?: string; content?: string };
        const isUser = m.role === "user";
        return (
          <div key={i} className={cn("flex gap-2", isUser ? "justify-end" : "justify-start")}>
            <div
              className={cn(
                "max-w-[85%] rounded-lg px-3 py-2 text-sm",
                isUser
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-foreground",
              )}
            >
              <p className="text-xs opacity-60 mb-1 capitalize">{m.role ?? "unknown"}</p>
              <p className="whitespace-pre-wrap">{String(m.content ?? "")}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
