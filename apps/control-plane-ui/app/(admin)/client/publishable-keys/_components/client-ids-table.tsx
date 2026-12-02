"use client";

import { DataTable } from "@/components/data-table/data-table";
import { getColumns } from "./columns";
import type { ClientIdWithAgent } from "@/lib/actions/publishable-keys";
import type { Agent } from "@prisma/client";

interface ClientIdsTableProps {
  keys: ClientIdWithAgent[];
  agents: Agent[];
}

export function ClientIdsTable({ keys, agents }: ClientIdsTableProps) {
  return <DataTable columns={getColumns(agents)} data={keys} />;
}
