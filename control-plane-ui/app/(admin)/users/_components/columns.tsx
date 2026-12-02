"use client";

import { ColumnDef } from "@tanstack/react-table";
import Link from "next/link";
import type { User } from "@prisma/client";
import { StatusBadge, RoleBadge } from "@/components/shared/status-badge";
import { DataTableColumnHeader } from "@/components/data-table/column-header";
import { formatRelativeDate, truncate } from "@/lib/utils";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export const columns: ColumnDef<User>[] = [
  {
    accessorKey: "email",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Email" />
    ),
    cell: ({ row }) => (
      <Link
        href={`/users/${row.original.nano_id}`}
        className="font-medium text-primary hover:underline"
      >
        {row.getValue("email")}
      </Link>
    ),
  },
  {
    accessorKey: "fullName",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Full Name" />
    ),
  },
  {
    accessorKey: "role",
    header: "Role",
    cell: ({ row }) => (
      <RoleBadge role={row.getValue("role") as "owner" | "admin" | "member"} />
    ),
  },
  {
    accessorKey: "isActive",
    header: "Status",
    cell: ({ row }) => <StatusBadge status={row.getValue("isActive")} />,
  },
  {
    accessorKey: "nano_id",
    header: "Nano ID",
    cell: ({ row }) => {
      const nanoId = row.getValue("nano_id") as string;
      const truncated = truncate(nanoId, 20);
      const needsTooltip = nanoId.length > 20;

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
