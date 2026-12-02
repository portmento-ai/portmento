import { getPublishableKeys } from "@/lib/actions/publishable-keys";
import { getAgents } from "@/lib/actions/agents";
import { PageHeader, PageContainer } from "@/components/layout/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { Key } from "lucide-react";
import { ClientIdsTable } from "./_components/client-ids-table";
import { CreateKeyDialog } from "./_components/create-key-dialog";
import { IntegrationPanel } from "./_components/integration-panel";

export default async function PublishableKeysPage() {
  const [keys, agents] = await Promise.all([getPublishableKeys(), getAgents()]);

  return (
    <PageContainer>
      <PageHeader
        title="Clients"
        description="Manage client IDs for API authentication. Optionally associate an agent with each client ID."
        actions={<CreateKeyDialog agents={agents} />}
      />
      {keys.length === 0 ? (
        <EmptyState
          icon={Key}
          title="No client IDs"
          description="Create your first client ID to enable client authentication."
        />
      ) : (
        <ClientIdsTable keys={keys} agents={agents} />
      )}
      <IntegrationPanel />
    </PageContainer>
  );
}
