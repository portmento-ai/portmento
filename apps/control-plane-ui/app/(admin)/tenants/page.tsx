import { Building2 } from "lucide-react";
import { getTenants } from "@/lib/actions/tenants";
import { PageHeader, PageContainer } from "@/components/layout/page-header";
import { DataTable } from "@/components/data-table/data-table";
import { EmptyState } from "@/components/shared/empty-state";
import { columns } from "./_components/columns";
import { CreateTenantDialog } from "./_components/create-tenant-dialog";

export default async function TenantsPage() {
  const tenants = await getTenants();

  return (
    <PageContainer>
      <PageHeader
        title="Tenants"
        description="Manage tenants on the platform"
        actions={<CreateTenantDialog />}
      />

      {tenants.length === 0 ? (
        <EmptyState
          icon={Building2}
          title="No tenants"
          description="Get started by creating your first tenant."
        />
      ) : (
        <DataTable
          columns={columns}
          data={tenants}
          searchKey="name"
          searchPlaceholder="Search tenants..."
        />
      )}
    </PageContainer>
  );
}
