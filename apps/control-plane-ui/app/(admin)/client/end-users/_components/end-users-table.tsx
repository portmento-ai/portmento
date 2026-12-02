"use client";

import { useState } from "react";
import type { end_users, end_user_identities } from "@prisma/client";
import { DataTable } from "@/components/data-table/data-table";
import { columns } from "./columns";
import { EndUserDrawer } from "./end-user-drawer";

type EndUserWithIdentities = end_users & {
  end_user_identities: end_user_identities[];
};

interface EndUsersTableProps {
  data: EndUserWithIdentities[];
}

export function EndUsersTable({ data }: EndUsersTableProps) {
  const [selectedUser, setSelectedUser] = useState<EndUserWithIdentities | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const handleRowClick = (row: EndUserWithIdentities) => {
    setSelectedUser(row);
    setDrawerOpen(true);
  };

  return (
    <>
      <DataTable
        columns={columns}
        data={data}
        searchKey="email"
        searchPlaceholder="Search by email..."
        onRowClick={handleRowClick}
      />
      <EndUserDrawer
        endUser={selectedUser}
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
      />
    </>
  );
}
