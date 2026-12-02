import { Plug } from "lucide-react";
import { getConnections } from "@/lib/actions/connections";
import { PageHeader, PageContainer } from "@/components/layout/page-header";
import { DataTable } from "@/components/data-table/data-table";
import { EmptyState } from "@/components/shared/empty-state";
import { columns } from "./_components/columns";
import { CreateConnectionSheet } from "./_components/create-connection-sheet";

export default async function ConnectionsPage() {
  const connections = await getConnections();

  return (
    <PageContainer>
      <PageHeader
        title="Connections"
        description="Manage integration connections"
        actions={<CreateConnectionSheet />}
      />

      {connections.length === 0 ? (
        <EmptyState
          icon={Plug}
          title="No connections"
          description="Get started by creating your first integration connection."
        />
      ) : (
        <DataTable
          columns={columns}
          data={connections}
          searchKey="name"
          searchPlaceholder="Search connections..."
        />
      )}
    </PageContainer>
  );
}
