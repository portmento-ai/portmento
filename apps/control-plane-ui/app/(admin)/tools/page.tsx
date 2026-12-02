import { Wrench } from "lucide-react";
import { getTools } from "@/lib/actions/tools";
import { PageHeader, PageContainer } from "@/components/layout/page-header";
import { DataTable } from "@/components/data-table/data-table";
import { EmptyState } from "@/components/shared/empty-state";
import { columns } from "./_components/columns";
import { CreateToolSheet } from "./_components/create-tool-sheet";

export default async function ToolsPage() {
  const tools = await getTools();

  return (
    <PageContainer>
      <PageHeader
        title="Tools"
        description="Manage tool definitions"
        actions={<CreateToolSheet />}
      />

      {tools.length === 0 ? (
        <EmptyState
          icon={Wrench}
          title="No tools"
          description="Get started by creating your first tool definition."
        />
      ) : (
        <DataTable
          columns={columns}
          data={tools}
          searchKey="name"
          searchPlaceholder="Search tools..."
        />
      )}
    </PageContainer>
  );
}
