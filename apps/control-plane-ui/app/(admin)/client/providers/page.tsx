import { getAuthProviders } from "@/lib/actions/auth-providers";
import { PageHeader, PageContainer } from "@/components/layout/page-header";
import { DataTable } from "@/components/data-table/data-table";
import { EmptyState } from "@/components/shared/empty-state";
import { ShieldCheck } from "lucide-react";
import { columns } from "./_components/columns";
import { CreateProviderSheet } from "./_components/create-provider-sheet";
export default async function ProvidersPage() {
  const providers = await getAuthProviders();

  return (
    <PageContainer>
      <PageHeader
        title="Auth Providers"
        description="Configure JWT/OIDC authentication providers for client authentication."
        actions={<CreateProviderSheet />}
      />
      {providers.length === 0 ? (
        <EmptyState
          icon={ShieldCheck}
          title="No auth providers"
          description="Create an auth provider to enable JWT authentication for end users."
        />
      ) : (
        <DataTable
          columns={columns}
          data={providers}
          searchKey="name"
          searchPlaceholder="Search providers..."
        />
      )}
    </PageContainer>
  );
}
