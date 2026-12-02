"use client";

import { ColumnDef } from "@tanstack/react-table";
import Link from "next/link";
import type { IntegrationConnection } from "@prisma/client";
import { StatusBadge, ConnectionTypeBadge } from "@/components/shared/status-badge";
import { DataTableColumnHeader } from "@/components/data-table/column-header";
import { formatRelativeDate, truncate } from "@/lib/utils";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

type ConnectionWithCreator = IntegrationConnection & {
  createdBy: { fullName: string | null } | null;
};

export const columns: ColumnDef<ConnectionWithCreator>[] = [
  {
    accessorKey: "name",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Name" />
    ),
    cell: ({ row }) => (
      <Link
        href={`/connections/${row.original.nano_id}`}
        className="font-medium text-primary hover:underline"
      >
        {row.getValue("name")}
      </Link>
    ),
  },
  {
    accessorKey: "connectionType",
    header: "Type",
    cell: ({ row }) => (
      <ConnectionTypeBadge
        type={row.getValue("connectionType") as "http" | "mcp" | "sql"}
      />
    ),
  },
  {
    accessorKey: "baseUrl",
    header: "Base URL",
    cell: ({ row }) => {
      const baseUrl = row.getValue("baseUrl") as string | null;
      if (!baseUrl) {
        return <span className="text-muted-foreground">—</span>;
      }
      const truncated = truncate(baseUrl, 40);
      const needsTooltip = baseUrl.length > 40;

      if (needsTooltip) {
        return (
          <Tooltip>
            <TooltipTrigger asChild>
              <code className="code-token cursor-help">
                {truncated}
              </code>
            </TooltipTrigger>
            <TooltipContent className="max-w-md">
              <code className="font-mono text-xs break-all">{baseUrl}</code>
            </TooltipContent>
          </Tooltip>
        );
      }

      return (
        <code className="code-token">
          {baseUrl}
        </code>
      );
    },
  },
  {
    accessorKey: "isActive",
    header: "Status",
    cell: ({ row }) => <StatusBadge status={row.getValue("isActive")} />,
  },
  {
    accessorKey: "createdBy",
    header: "Created By",
    cell: ({ row }) => {
      const createdBy = row.original.createdBy;
      return createdBy?.fullName || "—";
    },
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
