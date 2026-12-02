import { notFound } from "next/navigation";
import { Construction } from "lucide-react";
import { getEvalRun, getScenarioResults } from "@/lib/actions/eval-runs";
import { PageHeader, PageContainer } from "@/components/layout/page-header";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DefinitionList } from "@/components/shared/definition-list";
import { EvalRunSummaryCards } from "./_components/eval-run-summary-cards";
import { ScenarioResultsTable } from "./_components/scenario-results-table";
import { EvalRunStatusBadge, TriggerSourceBadge } from "@/components/shared/eval-badges";
import { formatDateTime } from "@/lib/utils";

interface EvalRunDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function EvalRunDetailPage({ params }: EvalRunDetailPageProps) {
  const { id } = await params;

  const [run, resultsData] = await Promise.all([
    getEvalRun(id),
    getScenarioResults(id, { size: 200 }),
  ]);

  if (!run) notFound();

  const results = resultsData.items;

  const metaItems = [
    { term: "Status", description: <EvalRunStatusBadge status={run.status} /> },
    { term: "Agent", description: run.agentName },
    {
      term: "Scenario set",
      description: run.scenarioSetName
        ? `${run.scenarioSetName} (v${run.scenarioSetVersion})`
        : "—",
    },
    { term: "Environment", description: <code className="text-xs bg-muted px-1.5 py-0.5 rounded">{run.environment}</code> },
    { term: "Trigger", description: <TriggerSourceBadge source={run.triggerSource} /> },
    { term: "Started", description: run.startedAt ? formatDateTime(run.startedAt) : "—" },
    { term: "Finished", description: run.finishedAt ? formatDateTime(run.finishedAt) : "—" },
    {
      term: "Compare run",
      description: run.compareRunNanoId
        ? <a href={`/evals/${run.compareRunNanoId}`} className="text-primary hover:underline text-sm">{run.compareRunNanoId.slice(0, 8)}</a>
        : "—",
    },
  ];

  const needsReviewResults = results.filter((r) => r.reviewStatus === "pending" && r.verdict !== "pending");

  return (
    <PageContainer>
      <PageHeader
        title={run.name ?? `Run ${run.nanoId.slice(0, 8)}`}
        breadcrumbs={[
          { label: "Eval Runs", href: "/evals" },
          { label: run.name ?? run.nanoId.slice(0, 8) },
        ]}
      />

      <div className="space-y-6">
        <EvalRunSummaryCards run={run} />

        <Tabs defaultValue="results" className="space-y-4">
          <TabsList>
            <TabsTrigger value="results">
              Scenario results
              {results.length > 0 && (
                <span className="ml-1.5 rounded-full bg-muted px-1.5 py-0.5 text-xs">
                  {results.length}
                </span>
              )}
            </TabsTrigger>
            <TabsTrigger value="failures">
              Failures
              {run.failed > 0 && (
                <span className="ml-1.5 rounded-full bg-red-100 text-red-700 px-1.5 py-0.5 text-xs">
                  {run.failed}
                </span>
              )}
            </TabsTrigger>
            <TabsTrigger value="review">
              Needs review
              {needsReviewResults.length > 0 && (
                <span className="ml-1.5 rounded-full bg-amber-100 text-amber-700 px-1.5 py-0.5 text-xs">
                  {needsReviewResults.length}
                </span>
              )}
            </TabsTrigger>
            <TabsTrigger value="meta">Run info</TabsTrigger>
            <TabsTrigger value="trace">Trace / debug</TabsTrigger>
            <TabsTrigger value="diff">Diff vs previous</TabsTrigger>
          </TabsList>

          <TabsContent value="results">
            <ScenarioResultsTable results={results} runNanoId={id} />
          </TabsContent>

          <TabsContent value="failures">
            <ScenarioResultsTable
              results={results}
              runNanoId={id}
              filterVerdict="failed"
            />
          </TabsContent>

          <TabsContent value="review">
            <ScenarioResultsTable
              results={needsReviewResults}
              runNanoId={id}
            />
          </TabsContent>

          <TabsContent value="meta">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Run metadata</CardTitle>
              </CardHeader>
              <CardContent>
                <DefinitionList items={metaItems} />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="trace">
            <div className="flex flex-col items-center justify-center rounded-lg border border-dashed p-16 text-center">
              <Construction className="h-8 w-8 text-muted-foreground mb-3" />
              <p className="text-sm font-medium">Trace / debug coming soon</p>
              <p className="text-xs text-muted-foreground mt-1">
                Full distributed trace viewer will be available here.
              </p>
            </div>
          </TabsContent>

          <TabsContent value="diff">
            <div className="flex flex-col items-center justify-center rounded-lg border border-dashed p-16 text-center">
              <Construction className="h-8 w-8 text-muted-foreground mb-3" />
              <p className="text-sm font-medium">Diff view coming soon</p>
              <p className="text-xs text-muted-foreground mt-1">
                {run.compareRunNanoId
                  ? `Comparing with run ${run.compareRunNanoId.slice(0, 8)}`
                  : "Set a compare run to enable diff view."}
              </p>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </PageContainer>
  );
}
