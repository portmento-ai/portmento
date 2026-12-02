"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { DataTableColumnHeader } from "@/components/data-table/column-header";
import { formatDateTime, truncate } from "@/lib/utils";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export type SessionRow = {
  sessionId: string;
  sessionType: string;
  agentId: string | null;
  userId: string | null;
  runCount: number;
  lastModel: string | null;
  lastStatus: string | null;
  createdAt: number;
};

export const columns: ColumnDef<SessionRow>[] = [
  {
    accessorKey: "createdAt",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Created" />
    ),
    cell: ({ row }) => {
      const ts = row.getValue("createdAt") as number;
      const date = new Date(ts * 1000);
      return (
        <Tooltip>
          <TooltipTrigger className="text-sm">
            {formatDateTime(date)}
          </TooltipTrigger>
          <TooltipContent>{date.toISOString()}</TooltipContent>
        </Tooltip>
      );
    },
  },
  {
    accessorKey: "sessionId",
    header: "Session ID",
    cell: ({ row }) => {
      const id = row.getValue("sessionId") as string;
      return (
        <Tooltip>
          <TooltipTrigger asChild>
            <code className="code-token-xs cursor-help">{truncate(id, 8)}</code>
          </TooltipTrigger>
          <TooltipContent>
            <code className="font-mono text-xs">{id}</code>
          </TooltipContent>
        </Tooltip>
      );
    },
  },
  {
    accessorKey: "sessionType",
    header: "Type",
    cell: ({ row }) => (
      <Badge variant="secondary">{row.getValue("sessionType")}</Badge>
    ),
  },
  {
    accessorKey: "agentId",
    header: "Agent ID",
    cell: ({ row }) => {
      const id = row.getValue("agentId") as string | null;
      if (!id) return <span className="text-muted-foreground">—</span>;
      return (
        <Tooltip>
          <TooltipTrigger asChild>
            <code className="code-token-xs cursor-help">{truncate(id, 8)}</code>
          </TooltipTrigger>
          <TooltipContent>
            <code className="font-mono text-xs">{id}</code>
          </TooltipContent>
        </Tooltip>
      );
    },
  },
  {
    accessorKey: "userId",
    header: "User ID",
    cell: ({ row }) => {
      const id = row.getValue("userId") as string | null;
      if (!id) return <span className="text-muted-foreground">—</span>;
      return <span className="text-sm font-mono">{id}</span>;
    },
  },
  {
    accessorKey: "runCount",
    header: "Turns",
    cell: ({ row }) => (
      <Badge variant="outline">{row.getValue("runCount")}</Badge>
    ),
  },
  {
    accessorKey: "lastModel",
    header: "Model",
    cell: ({ row }) => {
      const model = row.getValue("lastModel") as string | null;
      if (!model) return <span className="text-muted-foreground">—</span>;
      return <code className="code-token-xs">{model}</code>;
    },
  },
  {
    accessorKey: "lastStatus",
    header: "Last Status",
    cell: ({ row }) => {
      const status = row.getValue("lastStatus") as string | null;
      if (!status) return <span className="text-muted-foreground">—</span>;
      const variant =
        status === "COMPLETED"
          ? "success"
          : status === "FAILED" || status === "ERROR"
          ? "error"
          : "warning";
      return <Badge variant={variant}>{status}</Badge>;
    },
  },
];
