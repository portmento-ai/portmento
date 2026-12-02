"use client";

import { useRouter } from "next/navigation";
import { DataTable } from "@/components/data-table/data-table";
import { ColumnDef } from "@tanstack/react-table";
import { DataTableColumnHeader } from "@/components/data-table/column-header";
import { VerdictBadge, ReviewStatusBadge } from "@/components/shared/eval-badges";
import { formatRelativeDate, formatDateTime, cn } from "@/lib/utils";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type { EvalScenarioResult } from "@/types/evals";

const runHistoryColumns: ColumnDef<EvalScenarioResult>[] = [
  {
    accessorKey: "createdAt",
    header: ({ column }) => <DataTableColumnHeader column={column} title="Run date" />,
    cell: ({ row }) => (
      <Tooltip>
        <TooltipTrigger className="text-sm text-muted-foreground">
          {formatRelativeDate(row.original.createdAt)}
        </TooltipTrigger>
        <TooltipContent>{formatDateTime(row.original.createdAt)}</TooltipContent>
      </Tooltip>
    ),
  },
  {
    accessorKey: "scenarioVersion",
    header: "Version",
    cell: ({ row }) => (
      <span className="font-mono text-sm text-muted-foreground">v{row.original.scenarioVersion}</span>
    ),
  },
  {
    accessorKey: "verdict",
    header: "Verdict",
    cell: ({ row }) => <VerdictBadge verdict={row.original.verdict} />,
  },
  {
    accessorKey: "reviewStatus",
    header: "Review",
    cell: ({ row }) => <ReviewStatusBadge status={row.original.reviewStatus} />,
  },
  {
    accessorKey: "latencyMs",
    header: "Latency",
    cell: ({ row }) => {
      const ms = row.original.latencyMs;
      if (!ms) return <span className="text-muted-foreground">—</span>;
      return (
        <span className={cn(ms > 5000 ? "text-red-500" : ms > 2000 ? "text-amber-500" : "text-muted-foreground")}>
          {ms}ms
        </span>
      );
    },
  },
  {
    accessorKey: "toolErrors",
    header: "Tool errors",
    cell: ({ row }) => (
      <span className={row.original.toolErrors > 0 ? "text-red-500" : "text-muted-foreground"}>
        {row.original.toolErrors}
      </span>
    ),
  },
  {
    accessorKey: "reviewedByName",
    header: "Reviewed by",
    cell: ({ row }) => (
      <span className="text-sm text-muted-foreground">{row.original.reviewedByName ?? "—"}</span>
    ),
  },
];

interface RunHistoryTabProps {
  results: EvalScenarioResult[];
  scenarioNanoId: string;
}

export function RunHistoryTab({ results, scenarioNanoId }: RunHistoryTabProps) {
  const router = useRouter();

  if (results.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-lg border border-dashed p-16 text-center">
        <p className="text-sm font-medium">No runs yet</p>
        <p className="text-xs text-muted-foreground mt-1">
          This scenario has not been included in any eval run.
        </p>
      </div>
    );
  }

  return (
    <DataTable
      columns={runHistoryColumns}
      data={results}
      onRowClick={(r) => router.push(`/evals/${r.nanoId}/results/${r.nanoId}`)}
    />
  );
}
