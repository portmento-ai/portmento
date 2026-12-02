"use client";

import { ColumnDef } from "@tanstack/react-table";
import Link from "next/link";
import type { Tenant } from "@prisma/client";
import { StatusBadge } from "@/components/shared/status-badge";
import { DataTableColumnHeader } from "@/components/data-table/column-header";
import { formatRelativeDate, truncate } from "@/lib/utils";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export const columns: ColumnDef<Tenant>[] = [
  {
    accessorKey: "name",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Name" />
    ),
    cell: ({ row }) => (
      <Link
        href={`/tenants/${row.original.nano_id}`}
        className="font-medium text-primary hover:underline"
      >
        {row.getValue("name")}
      </Link>
    ),
  },
  {
    accessorKey: "slug",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Slug" />
    ),
    cell: ({ row }) => (
      <code className="code-token">
        {row.getValue("slug")}
      </code>
    ),
  },
  {
    accessorKey: "nano_id",
    header: "Nano ID",
    cell: ({ row }) => {
      const nanoId = row.getValue("nano_id") as string;
      const truncated = truncate(nanoId, 24);
      const needsTooltip = nanoId.length > 24;

      if (needsTooltip) {
        return (
          <Tooltip>
            <TooltipTrigger asChild>
              <code className="code-token cursor-help">
                {truncated}
              </code>
            </TooltipTrigger>
            <TooltipContent>
              <code className="font-mono text-xs">{nanoId}</code>
            </TooltipContent>
          </Tooltip>
        );
      }

      return (
        <code className="code-token">
          {nanoId}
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
