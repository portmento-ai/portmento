"use client";

import { useRouter } from "next/navigation";
import { ColumnDef } from "@tanstack/react-table";
import { DataTable } from "@/components/data-table/data-table";
import { columns } from "./columns";
import { ScenarioRowActions } from "./scenario-row-actions";
import type { Scenario } from "@/types/evals";

const columnsWithActions: ColumnDef<Scenario>[] = [
  ...columns,
  {
    id: "actions",
    cell: ({ row }) => <ScenarioRowActions scenario={row.original} />,
    size: 40,
  },
];

interface ScenariosTableProps {
  scenarios: Scenario[];
}

export function ScenariosTable({ scenarios }: ScenariosTableProps) {
  const router = useRouter();

  return (
    <DataTable
      columns={columnsWithActions}
      data={scenarios}
      searchKey="name"
      searchPlaceholder="Search scenarios..."
      onRowClick={(s) => router.push(`/scenarios/${s.nanoId}`)}
    />
  );
}
