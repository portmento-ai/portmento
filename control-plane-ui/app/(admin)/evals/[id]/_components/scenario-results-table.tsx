"use client";

import { useRouter } from "next/navigation";
import { DataTable } from "@/components/data-table/data-table";
import { scenarioResultColumns } from "./scenario-results-columns";
import type { EvalScenarioResult } from "@/types/evals";

interface ScenarioResultsTableProps {
  results: EvalScenarioResult[];
  runNanoId: string;
  filterVerdict?: string;
}

export function ScenarioResultsTable({
  results,
  runNanoId,
  filterVerdict,
}: ScenarioResultsTableProps) {
  const router = useRouter();

  const filtered =
    filterVerdict
      ? results.filter((r) => r.verdict === filterVerdict)
      : results;

  return (
    <DataTable
      columns={scenarioResultColumns}
      data={filtered}
      searchKey="scenarioName"
      searchPlaceholder="Search scenarios..."
      onRowClick={(r) => router.push(`/evals/${runNanoId}/results/${r.nanoId}`)}
    />
  );
}
