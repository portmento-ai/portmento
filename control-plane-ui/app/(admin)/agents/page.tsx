import { Bot } from "lucide-react";
import { getAgents } from "@/lib/actions/agents";
import { PageHeader, PageContainer } from "@/components/layout/page-header";
import { DataTable } from "@/components/data-table/data-table";
import { EmptyState } from "@/components/shared/empty-state";
import { columns } from "./_components/columns";
import { CreateAgentSheet } from "./_components/create-agent-sheet";

export default async function AgentsPage() {
  const agents = await getAgents();

  return (
    <PageContainer>
      <PageHeader
        title="Agents"
        description="Manage agent configurations"
        actions={<CreateAgentSheet />}
      />

      {agents.length === 0 ? (
        <EmptyState
          icon={Bot}
          title="No agents"
          description="Get started by creating your first agent."
        />
      ) : (
        <DataTable
          columns={columns}
          data={agents}
          searchKey="name"
          searchPlaceholder="Search agents..."
        />
      )}
    </PageContainer>
  );
}
