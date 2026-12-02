import { getEndUsers } from "@/lib/actions/end-users";
import { PageHeader, PageContainer } from "@/components/layout/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { UserCircle } from "lucide-react";
import { EndUsersTable } from "./_components/end-users-table";

export default async function EndUsersPage() {
  const endUsers = await getEndUsers();

  return (
    <PageContainer>
      <PageHeader
        title="End Users"
        description="View end users who have authenticated via your auth providers."
      />
      {endUsers.length === 0 ? (
        <EmptyState
          icon={UserCircle}
          title="No end users"
          description="End users will appear here after they authenticate using a configured auth provider."
        />
      ) : (
        <EndUsersTable data={endUsers} />
      )}
    </PageContainer>
  );
}
