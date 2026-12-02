"use client";

import { useRouter } from "next/navigation";
import { DataTable } from "@/components/data-table/data-table";
import { columns } from "./columns";
import type { EvalRun } from "@/types/evals";

interface EvalRunsTableProps {
  runs: EvalRun[];
}

export function EvalRunsTable({ runs }: EvalRunsTableProps) {
  const router = useRouter();

  return (
    <DataTable
      columns={columns}
      data={runs}
      searchKey="name"
      searchPlaceholder="Search runs..."
      onRowClick={(run) => router.push(`/evals/${run.nanoId}`)}
    />
  );
}
