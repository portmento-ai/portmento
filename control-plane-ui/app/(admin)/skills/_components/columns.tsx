"use client";

import { ColumnDef } from "@tanstack/react-table";
import Link from "next/link";
import type { Skill } from "@prisma/client";
import { StatusBadge } from "@/components/shared/status-badge";
import { Badge } from "@/components/ui/badge";
import { DataTableColumnHeader } from "@/components/data-table/column-header";
import { formatRelativeDate, truncate } from "@/lib/utils";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export const columns: ColumnDef<Skill>[] = [
  {
    accessorKey: "name",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Name" />
    ),
    cell: ({ row }) => (
      <Link
        href={`/skills/${row.original.nano_id}`}
        className="font-mono text-primary hover:underline"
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
    accessorKey: "contentType",
    header: "Content Type",
    cell: ({ row }) => {
      const contentType = row.getValue("contentType") as string;
      const type = contentType.split("/")[1];
      return (
        <Badge variant="secondary" className="text-xs">
          {type}
        </Badge>
      );
    },
  },
  {
    accessorKey: "enforceAllowedTools",
    header: "Enforce Tools",
    cell: ({ row }) => {
      const enforce = row.getValue("enforceAllowedTools") as boolean;
      if (!enforce) {
        return <span className="text-muted-foreground">—</span>;
      }
      return (
        <Badge variant="warning" className="text-xs">
          Enforced
        </Badge>
      );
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
    accessorKey: "updatedAt",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Updated" />
    ),
    cell: ({ row }) => {
      const date = row.getValue("updatedAt") as Date;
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
