import { Suspense } from "react";
import { FlaskConical } from "lucide-react";
import { getEvalRuns } from "@/lib/actions/eval-runs";
import { PageHeader, PageContainer } from "@/components/layout/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { EvalRunsTable } from "./_components/eval-runs-table";
import { EvalRunFilters } from "./_components/eval-run-filters";
import { CreateEvalRunDialog } from "./_components/create-eval-run-dialog";

interface EvalRunsPageProps {
  searchParams: Promise<{
    status?: string;
    environment?: string;
    triggerSource?: string;
    agentNanoId?: string;
  }>;
}

export default async function EvalRunsPage({ searchParams }: EvalRunsPageProps) {
  const params = await searchParams;

  const data = await getEvalRuns({
    status: params.status,
    environment: params.environment,
    triggerSource: params.triggerSource,
    agentNanoId: params.agentNanoId,
    size: 100,
  });

  const runs = data.items;

  return (
    <PageContainer>
      <PageHeader
        title="Eval Runs"
        description="Execution history for your eval suites"
        actions={<CreateEvalRunDialog />}
      />

      <div className="mb-4">
        <Suspense>
          <EvalRunFilters />
        </Suspense>
      </div>

      {runs.length === 0 ? (
        <EmptyState
          icon={FlaskConical}
          title="No eval runs"
          description="Create a new eval run to start testing your agents."
        />
      ) : (
        <EvalRunsTable runs={runs} />
      )}
    </PageContainer>
  );
}
