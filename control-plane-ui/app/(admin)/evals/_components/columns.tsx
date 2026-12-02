"use client";

import { ColumnDef } from "@tanstack/react-table";
import Link from "next/link";
import { DataTableColumnHeader } from "@/components/data-table/column-header";
import {
  EvalRunStatusBadge,
  TriggerSourceBadge,
} from "@/components/shared/eval-badges";
import { formatDateTime, formatRelativeDate, cn } from "@/lib/utils";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type { EvalRun } from "@/types/evals";

function PassRateCell({ passed, total }: { passed: number; total: number }) {
  if (total === 0) return <span className="text-muted-foreground">—</span>;
  const pct = Math.round((passed / total) * 100);
  return (
    <span className={cn(pct >= 80 ? "text-green-600" : pct >= 50 ? "text-amber-600" : "text-red-600")}>
      {pct}%
    </span>
  );
}

function DurationCell({ ms }: { ms: number | null }) {
  if (!ms) return <span className="text-muted-foreground">—</span>;
  if (ms < 1000) return <span className="text-muted-foreground">{ms}ms</span>;
  const s = (ms / 1000).toFixed(1);
  return <span className="text-muted-foreground">{s}s</span>;
}

function LatencyCell({ ms }: { ms: number | null }) {
  if (!ms) return <span className="text-muted-foreground">—</span>;
  return (
    <span className={cn(ms > 5000 ? "text-red-500" : ms > 2000 ? "text-amber-500" : "text-muted-foreground")}>
      {ms}ms
    </span>
  );
}

export const columns: ColumnDef<EvalRun>[] = [
  {
    accessorKey: "name",
    header: ({ column }) => <DataTableColumnHeader column={column} title="Run" />,
    cell: ({ row }) => (
      <Link
        href={`/evals/${row.original.nanoId}`}
        className="font-medium text-primary hover:underline max-w-[200px] truncate block"
        onClick={(e) => e.stopPropagation()}
      >
        {row.original.name ?? row.original.nanoId.slice(0, 8)}
      </Link>
    ),
  },
  {
    accessorKey: "agentName",
    header: "Agent",
    cell: ({ row }) => (
      <span className="text-sm">{row.original.agentName}</span>
    ),
  },
  {
    accessorKey: "scenarioSetName",
    header: "Scenario Set",
    cell: ({ row }) => (
      <span className="text-sm text-muted-foreground">
        {row.original.scenarioSetName
          ? `${row.original.scenarioSetName} v${row.original.scenarioSetVersion}`
          : "—"}
      </span>
    ),
  },
  {
    accessorKey: "environment",
    header: "Env",
    cell: ({ row }) => (
      <code className="text-xs bg-muted px-1.5 py-0.5 rounded">
        {row.original.environment}
      </code>
    ),
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => <EvalRunStatusBadge status={row.original.status} />,
  },
  {
    accessorKey: "passed",
    header: "Pass rate",
    cell: ({ row }) => (
      <div className="flex items-center gap-1.5 text-sm">
        <PassRateCell passed={row.original.passed} total={row.original.totalScenarios} />
        <span className="text-muted-foreground text-xs">
          ({row.original.passed}/{row.original.totalScenarios})
        </span>
      </div>
    ),
  },
  {
    accessorKey: "failed",
    header: "Failed",
    cell: ({ row }) => (
      <span className={row.original.failed > 0 ? "text-red-600 font-medium" : "text-muted-foreground"}>
        {row.original.failed}
      </span>
    ),
  },
  {
    accessorKey: "needsReview",
    header: "Review",
    cell: ({ row }) => (
      <span className={row.original.needsReview > 0 ? "text-amber-600 font-medium" : "text-muted-foreground"}>
        {row.original.needsReview}
      </span>
    ),
  },
  {
    accessorKey: "avgLatencyMs",
    header: "Avg latency",
    cell: ({ row }) => <LatencyCell ms={row.original.avgLatencyMs} />,
  },
  {
    accessorKey: "totalToolErrors",
    header: "Tool errors",
    cell: ({ row }) => (
      <span className={row.original.totalToolErrors > 0 ? "text-red-500" : "text-muted-foreground"}>
        {row.original.totalToolErrors}
      </span>
    ),
  },
  {
    accessorKey: "durationMs",
    header: "Duration",
    cell: ({ row }) => <DurationCell ms={row.original.durationMs} />,
  },
  {
    accessorKey: "triggerSource",
    header: "Trigger",
    cell: ({ row }) => <TriggerSourceBadge source={row.original.triggerSource} />,
  },
  {
    accessorKey: "startedAt",
    header: ({ column }) => <DataTableColumnHeader column={column} title="Started" />,
    cell: ({ row }) => {
      const d = row.original.startedAt;
      if (!d) return <span className="text-muted-foreground">—</span>;
      return (
        <Tooltip>
          <TooltipTrigger className="text-sm text-muted-foreground">
            {formatRelativeDate(d)}
          </TooltipTrigger>
          <TooltipContent>{formatDateTime(d)}</TooltipContent>
        </Tooltip>
      );
    },
  },
];
