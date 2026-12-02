"use client";

import { ColumnDef } from "@tanstack/react-table";
import { DataTableColumnHeader } from "@/components/data-table/column-header";
import { ScenarioStatusBadge } from "@/components/shared/eval-badges";
import { Badge } from "@/components/ui/badge";
import { formatRelativeDate, formatDateTime } from "@/lib/utils";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type { Scenario } from "@/types/evals";

export const columns: ColumnDef<Scenario>[] = [
  {
    accessorKey: "name",
    header: ({ column }) => <DataTableColumnHeader column={column} title="Name" />,
    cell: ({ row }) => (
      <div>
        <p className="font-medium text-sm">{row.original.name}</p>
        {row.original.description && (
          <p className="text-xs text-muted-foreground truncate max-w-[240px]">
            {row.original.description}
          </p>
        )}
      </div>
    ),
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => <ScenarioStatusBadge status={row.original.status} />,
  },
  {
    accessorKey: "persona",
    header: "Persona",
    cell: ({ row }) => (
      <span className="text-sm text-muted-foreground">{row.original.persona ?? "—"}</span>
    ),
  },
  {
    accessorKey: "category",
    header: "Category",
    cell: ({ row }) => (
      <span className="text-sm text-muted-foreground">{row.original.category ?? "—"}</span>
    ),
  },
  {
    accessorKey: "tags",
    header: "Tags",
    cell: ({ row }) => {
      const tags = row.original.tags;
      if (!tags || tags.length === 0) return <span className="text-muted-foreground">—</span>;
      return (
        <div className="flex flex-wrap gap-1">
          {tags.slice(0, 3).map((tag) => (
            <Badge key={tag} variant="secondary" className="text-xs px-1.5 py-0">
              {tag}
            </Badge>
          ))}
          {tags.length > 3 && (
            <Badge variant="outline" className="text-xs px-1.5 py-0">
              +{tags.length - 3}
            </Badge>
          )}
        </div>
      );
    },
  },
  {
    accessorKey: "version",
    header: "Version",
    cell: ({ row }) => (
      <span className="text-sm text-muted-foreground">v{row.original.version}</span>
    ),
  },
  {
    accessorKey: "agentName",
    header: "Agent",
    cell: ({ row }) => (
      <span className="text-sm text-muted-foreground">{row.original.agentName ?? "—"}</span>
    ),
  },
  {
    accessorKey: "ownerName",
    header: "Owner",
    cell: ({ row }) => (
      <span className="text-sm text-muted-foreground">{row.original.ownerName ?? "—"}</span>
    ),
  },
  {
    accessorKey: "updatedAt",
    header: ({ column }) => <DataTableColumnHeader column={column} title="Last edited" />,
    cell: ({ row }) => {
      const d = row.original.updatedAt ?? row.original.createdAt;
      return (
        <Tooltip>
          <TooltipTrigger className="text-sm text-muted-foreground">
            {formatRelativeDate(d)}
          </TooltipTrigger>
          <TooltipContent>{formatDateTime(d)}</TooltipContent>
        </Tooltip>
      );
    },
  },
];
