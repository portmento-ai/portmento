"use client";

import { ColumnDef } from "@tanstack/react-table";
import Link from "next/link";
import type { ToolBinding, ToolDefinition, IntegrationConnection } from "@prisma/client";
import { StatusBadge, ConnectionTypeBadge } from "@/components/shared/status-badge";
import { DataTableColumnHeader } from "@/components/data-table/column-header";
import { formatRelativeDate } from "@/lib/utils";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

type BindingWithRelations = ToolBinding & {
  tool: Pick<ToolDefinition, "nano_id" | "name" | "displayName">;
  connection: Pick<IntegrationConnection, "nano_id" | "name" | "connectionType">;
};

export const columns: ColumnDef<BindingWithRelations>[] = [
  {
    accessorKey: "tool",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Tool" />
    ),
    cell: ({ row }) => (
      <Link
        href={`/tools/${row.original.tool.nano_id}`}
        className="font-medium text-primary hover:underline"
      >
        {row.original.tool.name}
      </Link>
    ),
  },
  {
    accessorKey: "connection",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Connection" />
    ),
    cell: ({ row }) => (
      <Link
        href={`/connections/${row.original.connection.nano_id}`}
        className="font-medium text-primary hover:underline"
      >
        {row.original.connection.name}
      </Link>
    ),
  },
  {
    id: "methodTarget",
    header: "Method/Target",
    cell: ({ row }) => {
      const binding = row.original;
      if (binding.httpMethod) {
        return (
          <code className="text-sm">
            {binding.httpMethod} {binding.pathTemplate}
          </code>
        );
      }
      if (binding.mcpToolName) {
        return (
          <code className="text-sm">mcp: {binding.mcpToolName}</code>
        );
      }
      if (binding.sqlQuery) {
        const truncated =
          binding.sqlQuery.length > 30
            ? `${binding.sqlQuery.substring(0, 30)}...`
            : binding.sqlQuery;
        return (
          <Tooltip>
            <TooltipTrigger asChild>
              <code className="text-sm cursor-help">sql: {truncated}</code>
            </TooltipTrigger>
            <TooltipContent className="max-w-md">
              <code className="text-xs whitespace-pre-wrap">{binding.sqlQuery}</code>
            </TooltipContent>
          </Tooltip>
        );
      }
      return <span className="text-muted-foreground">—</span>;
    },
  },
  {
    accessorKey: "isActive",
    header: "Status",
    cell: ({ row }) => <StatusBadge status={row.getValue("isActive")} />,
  },
  {
    accessorKey: "version",
    header: "Version",
    cell: ({ row }) => (
      <code className="code-token">
        v{row.getValue("version")}
      </code>
    ),
  },
  {
    accessorKey: "createdAt",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Created" />
    ),
    cell: ({ row }) => {
      const date = row.getValue("createdAt") as Date;
      return (
        <Tooltip>
          <TooltipTrigger className="text-muted-foreground">
            {formatRelativeDate(date)}
          </TooltipTrigger>
          <TooltipContent>{date.toISOString()}</TooltipContent>
        </Tooltip>
      );
    },
  },
];
