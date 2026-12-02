export const dynamic = "force-dynamic";

import { Activity } from "lucide-react";
import { getRuns } from "@/lib/actions/runs";
import { PageHeader, PageContainer } from "@/components/layout/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { RunsList } from "./_components/runs-list";
import { RefreshButton } from "@/components/shared/refresh-button";

export default async function RunsPage() {
  const runs = await getRuns();

  return (
    <PageContainer>
      <PageHeader
        title="Tool Runs"
        description="View tool execution history"
        actions={<RefreshButton />}
      />

      {runs.length === 0 ? (
        <EmptyState
          icon={Activity}
          title="No runs"
          description="Tool runs will appear here once agents start executing tools."
        />
      ) : (
        <RunsList runs={runs} />
      )}
    </PageContainer>
  );
}
