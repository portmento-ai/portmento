"use client";

import { ColumnDef } from "@tanstack/react-table";
import Link from "next/link";
import type { Agent, User } from "@prisma/client";
import { StatusBadge } from "@/components/shared/status-badge";
import { DataTableColumnHeader } from "@/components/data-table/column-header";
import { formatRelativeDate, truncate } from "@/lib/utils";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

type AgentWithCreator = Agent & {
  createdBy: Pick<User, "fullName"> | null;
};

export const columns: ColumnDef<AgentWithCreator>[] = [
  {
    accessorKey: "name",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Name" />
    ),
    cell: ({ row }) => (
      <Link
        href={`/agents/${row.original.nano_id}`}
        className="font-medium text-primary hover:underline"
      >
        {row.getValue("name")}
      </Link>
    ),
  },
  {
    accessorKey: "description",
    header: "Description",
    cell: ({ row }) => {
      const description = row.getValue("description") as string | null;
      if (!description) {
        return <span className="text-muted-foreground">—</span>;
      }
      const truncated = truncate(description, 60);
      const needsTooltip = description.length > 60;

      if (needsTooltip) {
        return (
          <Tooltip>
            <TooltipTrigger className="text-left cursor-help">
              {truncated}
            </TooltipTrigger>
            <TooltipContent className="max-w-md">
              {description}
            </TooltipContent>
          </Tooltip>
        );
      }

      return <span>{description}</span>;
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
    accessorKey: "createdBy",
    header: "Created By",
    cell: ({ row }) => {
      const createdBy = row.original.createdBy;
      return createdBy?.fullName || "—";
    },
  },
  {
    accessorKey: "updatedAt",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Updated" />
    ),
    cell: ({ row }) => {
      const date = row.getValue("updatedAt") as Date | null;
      if (!date) return <span className="text-muted-foreground">—</span>;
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
