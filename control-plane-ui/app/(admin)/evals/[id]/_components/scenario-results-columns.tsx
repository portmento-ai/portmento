"use client";

import { ColumnDef } from "@tanstack/react-table";
import { DataTableColumnHeader } from "@/components/data-table/column-header";
import { VerdictBadge, ReviewStatusBadge } from "@/components/shared/eval-badges";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { CheckCircle2, XCircle, MinusCircle } from "lucide-react";
import type { EvalScenarioResult } from "@/types/evals";

function CorrectnessIcon({ value }: { value: boolean | null }) {
  if (value === null) return <MinusCircle className="h-4 w-4 text-muted-foreground" />;
  return value ? (
    <CheckCircle2 className="h-4 w-4 text-green-500" />
  ) : (
    <XCircle className="h-4 w-4 text-red-500" />
  );
}

export const scenarioResultColumns: ColumnDef<EvalScenarioResult>[] = [
  {
    accessorKey: "scenarioName",
    header: ({ column }) => <DataTableColumnHeader column={column} title="Scenario" />,
    cell: ({ row }) => (
      <div>
        <p className="font-medium text-sm">{row.original.scenarioName}</p>
        <p className="text-xs text-muted-foreground">v{row.original.scenarioVersion}</p>
      </div>
    ),
  },
  {
    accessorKey: "persona",
    header: "Persona",
    cell: ({ row }) => (
      <span className="text-sm text-muted-foreground">{row.original.persona ?? "—"}</span>
    ),
  },
  {
    accessorKey: "inputType",
    header: "Input",
    cell: ({ row }) => (
      <Badge variant="outline" className="text-xs capitalize">
        {row.original.inputType.replace("_", "-")}
      </Badge>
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
    accessorKey: "outputCorrectness",
    header: "Output",
    cell: ({ row }) => (
      <Tooltip>
        <TooltipTrigger>
          <CorrectnessIcon value={row.original.outputCorrectness} />
        </TooltipTrigger>
        <TooltipContent>Output correctness</TooltipContent>
      </Tooltip>
    ),
  },
  {
    accessorKey: "toolCorrectness",
    header: "Tools",
    cell: ({ row }) => (
      <Tooltip>
        <TooltipTrigger>
          <CorrectnessIcon value={row.original.toolCorrectness} />
        </TooltipTrigger>
        <TooltipContent>Tool correctness</TooltipContent>
      </Tooltip>
    ),
  },
  {
    accessorKey: "toolErrors",
    header: "Errors",
    cell: ({ row }) => (
      <span className={row.original.toolErrors > 0 ? "text-red-500 font-medium" : "text-muted-foreground"}>
        {row.original.toolErrors}
      </span>
    ),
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
    accessorKey: "costCents",
    header: "Cost",
    cell: ({ row }) => {
      const c = row.original.costCents;
      if (c == null) return <span className="text-muted-foreground">—</span>;
      return <span className="text-sm">${(c / 100).toFixed(4)}</span>;
    },
  },
  {
    accessorKey: "reviewedByName",
    header: "Reviewed by",
    cell: ({ row }) => (
      <span className="text-sm text-muted-foreground">{row.original.reviewedByName ?? "—"}</span>
    ),
  },
];
