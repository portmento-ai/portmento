import { Link2 } from "lucide-react";
import { getBindings } from "@/lib/actions/bindings";
import { PageHeader, PageContainer } from "@/components/layout/page-header";
import { DataTable } from "@/components/data-table/data-table";
import { EmptyState } from "@/components/shared/empty-state";
import { columns } from "./_components/columns";
import { CreateBindingSheet } from "./_components/create-binding-sheet";

export default async function BindingsPage() {
  const bindings = await getBindings();

  return (
    <PageContainer>
      <PageHeader
        title="Bindings"
        description="Manage tool bindings to connections"
        actions={<CreateBindingSheet />}
      />

      {bindings.length === 0 ? (
        <EmptyState
          icon={Link2}
          title="No bindings"
          description="Get started by creating your first tool binding."
        />
      ) : (
        <DataTable
          columns={columns}
          data={bindings}
          searchKey="tool"
          searchPlaceholder="Search bindings..."
        />
      )}
    </PageContainer>
  );
}
