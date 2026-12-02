"use client";

import { ColumnDef } from "@tanstack/react-table";
import Link from "next/link";
import type { ToolRun, ToolDefinition, User } from "@prisma/client";
import { StatusBadge } from "@/components/shared/status-badge";
import { DataTableColumnHeader } from "@/components/data-table/column-header";
import { formatDateTime, truncate } from "@/lib/utils";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

type RunWithRelations = ToolRun & {
  tool: Pick<ToolDefinition, "nano_id" | "name" | "displayName">;
  users: Pick<User, "nano_id" | "email" | "fullName"> | null;
  binding: { nano_id: string } | null;
};

export const columns: ColumnDef<RunWithRelations>[] = [
  {
    accessorKey: "startedAt",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Started At" />
    ),
    cell: ({ row }) => {
      const date = row.getValue("startedAt") as Date;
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
    accessorKey: "tool",
    header: "Tool",
    cell: ({ row }) => (
      <Link
        href={`/tools/${row.original.tool.nano_id}`}
        className="font-medium text-primary hover:underline"
      >
        {row.original.tool.displayName}
      </Link>
    ),
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => (
      <StatusBadge
        status={row.getValue("status") as "started" | "succeeded" | "failed" | "blocked"}
        showIcon
      />
    ),
  },
  {
    accessorKey: "latencyMs",
    header: "Latency",
    cell: ({ row }) => {
      const latency = row.getValue("latencyMs") as number | null;
      if (!latency) {
        return <span className="text-muted-foreground">—</span>;
      }
      return (
        <span
          className={cn(
            latency > 2000
              ? "text-red-500"
              : latency > 500
              ? "text-amber-500"
              : "text-muted-foreground"
          )}
        >
          {latency}ms
        </span>
      );
    },
  },
  {
    accessorKey: "users",
    header: "User",
    cell: ({ row }) => {
      const user = row.original.users;
      if (!user) {
        return <span className="text-muted-foreground">—</span>;
      }
      return (
        <Link
          href={`/users/${user.nano_id}`}
          className="text-primary hover:underline"
        >
          {user.email}
        </Link>
      );
    },
  },
  {
    accessorKey: "sessionId",
    header: "Session",
    cell: ({ row }) => {
      const sessionId = row.getValue("sessionId") as number | null;
      if (!sessionId) {
        return <span className="text-muted-foreground">—</span>;
      }
      return <span>{sessionId}</span>;
    },
  },
  {
    accessorKey: "traceId",
    header: "Trace ID",
    cell: ({ row }) => {
      const traceId = row.getValue("traceId") as string | null;
      if (!traceId) {
        return <span className="text-muted-foreground">—</span>;
      }
      const truncated = truncate(traceId, 8);
      return (
        <Tooltip>
          <TooltipTrigger asChild>
            <code className="code-token-xs cursor-help">
              {truncated}
            </code>
          </TooltipTrigger>
          <TooltipContent>
            <code className="font-mono text-xs">{traceId}</code>
          </TooltipContent>
        </Tooltip>
      );
    },
  },
];
