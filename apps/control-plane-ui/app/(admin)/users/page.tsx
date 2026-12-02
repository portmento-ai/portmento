import { Users } from "lucide-react";
import { getUsers } from "@/lib/actions/users";
import { PageHeader, PageContainer } from "@/components/layout/page-header";
import { DataTable } from "@/components/data-table/data-table";
import { EmptyState } from "@/components/shared/empty-state";
import { columns } from "./_components/columns";
import { CreateUserDialog } from "./_components/create-user-dialog";

export default async function UsersPage() {
  const users = await getUsers();

  return (
    <PageContainer>
      <PageHeader
        title="Users"
        description="Manage users in the current tenant"
        actions={<CreateUserDialog />}
      />

      {users.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No users"
          description="Get started by creating your first user."
        />
      ) : (
        <DataTable
          columns={columns}
          data={users}
          searchKey="email"
          searchPlaceholder="Search by email..."
        />
      )}
    </PageContainer>
  );
}
