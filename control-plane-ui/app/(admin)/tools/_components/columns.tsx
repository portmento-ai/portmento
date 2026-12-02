"use client";

import { ColumnDef } from "@tanstack/react-table";
import Link from "next/link";
import type { ToolDefinition } from "@prisma/client";
import { StatusBadge, EffectBadge } from "@/components/shared/status-badge";
import { Badge } from "@/components/ui/badge";
import { DataTableColumnHeader } from "@/components/data-table/column-header";
import { formatRelativeDate } from "@/lib/utils";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

export const columns: ColumnDef<ToolDefinition>[] = [
  {
    accessorKey: "name",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Name" />
    ),
    cell: ({ row }) => (
      <Link
        href={`/tools/${row.original.nano_id}`}
        className={cn(
          "font-mono text-primary hover:underline",
          row.original.isDeleted && "line-through text-muted-foreground"
        )}
      >
        {row.getValue("name")}
      </Link>
    ),
  },
  {
    accessorKey: "displayName",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Display Name" />
    ),
    cell: ({ row }) => (
      <span className={cn(row.original.isDeleted && "text-muted-foreground")}>
        {row.getValue("displayName")}
      </span>
    ),
  },
  {
    accessorKey: "effect",
    header: "Effect",
    cell: ({ row }) => {
      const effect = row.getValue("effect") as string | null;
      return <EffectBadge effect={effect as "read" | "write" | null} />;
    },
  },
  {
    accessorKey: "categories",
    header: "Categories",
    cell: ({ row }) => {
      const categories = row.getValue("categories") as string[];
      if (!categories || categories.length === 0) {
        return <span className="text-muted-foreground">—</span>;
      }

      const displayCategories = categories.slice(0, 2);
      const remaining = categories.length - 2;

      return (
        <div className="flex flex-wrap gap-1">
          {displayCategories.map((cat) => (
            <Badge key={cat} variant="secondary" className="text-xs">
              {cat}
            </Badge>
          ))}
          {remaining > 0 && (
            <Tooltip>
              <TooltipTrigger asChild>
                <Badge variant="outline" className="text-xs cursor-help">
                  +{remaining} more
                </Badge>
              </TooltipTrigger>
              <TooltipContent>
                {categories.slice(2).join(", ")}
              </TooltipContent>
            </Tooltip>
          )}
        </div>
      );
    },
  },
  {
    accessorKey: "isActive",
    header: "Status",
    cell: ({ row }) => {
      if (row.original.isDeleted) {
        return <StatusBadge status="deleted" />;
      }
      return <StatusBadge status={row.getValue("isActive")} />;
    },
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
