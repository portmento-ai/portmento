import { notFound } from "next/navigation";
import { Construction, RotateCcw, Copy, Archive } from "lucide-react";
import {
  getScenario,
  getScenarioVersions,
  getScenarioRunHistory,
} from "@/lib/actions/scenarios";
import { PageHeader, PageContainer } from "@/components/layout/page-header";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { ScenarioStatusBadge } from "@/components/shared/eval-badges";
import { DefinitionTab } from "./_components/definition-tab";
import { VersionsTab } from "./_components/versions-tab";
import { RunHistoryTab } from "./_components/run-history-tab";
import { ScenarioDetailActions } from "./_components/scenario-detail-actions";

interface ScenarioDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function ScenarioDetailPage({ params }: ScenarioDetailPageProps) {
  const { id } = await params;

  const [scenario, versions, runHistoryData] = await Promise.all([
    getScenario(id),
    getScenarioVersions(id),
    getScenarioRunHistory(id, { size: 100 }),
  ]);

  if (!scenario) notFound();

  const runHistory = runHistoryData.items;

  return (
    <PageContainer>
      <PageHeader
        title={scenario.name}
        breadcrumbs={[
          { label: "Scenarios", href: "/scenarios" },
          { label: scenario.name },
        ]}
        actions={
          <div className="flex items-center gap-2">
            <ScenarioStatusBadge status={scenario.status} />
            <ScenarioDetailActions scenario={scenario} />
          </div>
        }
      />

      <Tabs defaultValue="definition" className="space-y-4">
        <TabsList>
          <TabsTrigger value="definition">Definition</TabsTrigger>
          <TabsTrigger value="versions">
            Versions
            <span className="ml-1.5 rounded-full bg-muted px-1.5 py-0.5 text-xs">
              {versions.length}
            </span>
          </TabsTrigger>
          <TabsTrigger value="run-history">
            Run history
            {runHistory.length > 0 && (
              <span className="ml-1.5 rounded-full bg-muted px-1.5 py-0.5 text-xs">
                {runHistory.length}
              </span>
            )}
          </TabsTrigger>
          <TabsTrigger value="review-history">Review history</TabsTrigger>
          <TabsTrigger value="regressions">Linked regressions</TabsTrigger>
        </TabsList>

        <TabsContent value="definition">
          <DefinitionTab scenario={scenario} />
        </TabsContent>

        <TabsContent value="versions">
          <VersionsTab versions={versions} currentVersion={scenario.version} />
        </TabsContent>

        <TabsContent value="run-history">
          <RunHistoryTab results={runHistory} scenarioNanoId={id} />
        </TabsContent>

        <TabsContent value="review-history">
          <div className="flex flex-col items-center justify-center rounded-lg border border-dashed p-16 text-center">
            <Construction className="h-8 w-8 text-muted-foreground mb-3" />
            <p className="text-sm font-medium">Review history coming soon</p>
            <p className="text-xs text-muted-foreground mt-1">
              Aggregated review and scoring history across all runs.
            </p>
          </div>
        </TabsContent>

        <TabsContent value="regressions">
          <div className="flex flex-col items-center justify-center rounded-lg border border-dashed p-16 text-center">
            <Construction className="h-8 w-8 text-muted-foreground mb-3" />
            <p className="text-sm font-medium">Linked regressions coming soon</p>
            <p className="text-xs text-muted-foreground mt-1">
              Track which regressions were caught by this scenario.
            </p>
          </div>
        </TabsContent>
      </Tabs>
    </PageContainer>
  );
}
