"use client";

import { ColumnDef } from "@tanstack/react-table";
import Link from "next/link";
import type { tenant_auth_providers } from "@prisma/client";
import { Badge } from "@/components/ui/badge";
import { DataTableColumnHeader } from "@/components/data-table/column-header";
import { formatRelativeDate, truncate } from "@/lib/utils";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

function ProviderTypeBadge({ type }: { type: string }) {
  return (
    <Badge variant={type === "oidc" ? "info" : "purple"}>
      {type === "oidc" ? "OIDC" : "JWT Static"}
    </Badge>
  );
}

export const columns: ColumnDef<tenant_auth_providers>[] = [
  {
    accessorKey: "name",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Name" />
    ),
    cell: ({ row }) => (
      <Link
        href={`/client/providers/${row.original.nano_id}`}
        className="font-medium text-primary hover:underline"
      >
        {row.getValue("name")}
      </Link>
    ),
  },
  {
    accessorKey: "provider_type",
    header: "Type",
    cell: ({ row }) => (
      <ProviderTypeBadge type={row.getValue("provider_type")} />
    ),
  },
  {
    accessorKey: "issuer_url",
    header: "Issuer URL",
    cell: ({ row }) => {
      const url = row.getValue("issuer_url") as string;
      return (
        <Tooltip>
          <TooltipTrigger asChild>
            <code className="code-token-xs cursor-help">
              {truncate(url, 40)}
            </code>
          </TooltipTrigger>
          <TooltipContent>
            <code className="font-mono text-xs">{url}</code>
          </TooltipContent>
        </Tooltip>
      );
    },
  },
  {
    accessorKey: "audience",
    header: "Audience",
    cell: ({ row }) => {
      const audience = row.getValue("audience") as string | null;
      if (!audience) return <span className="text-muted-foreground">—</span>;
      return <span className="text-sm">{audience}</span>;
    },
  },
  {
    accessorKey: "is_active",
    header: "Status",
    cell: ({ row }) => {
      const isActive = row.getValue("is_active") as boolean;
      return (
        <Badge variant={isActive ? "success" : "error"}>
          {isActive ? "Active" : "Inactive"}
        </Badge>
      );
    },
  },
  {
    accessorKey: "created_at",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Created" />
    ),
    cell: ({ row }) => {
      const date = row.getValue("created_at") as Date;
      return (
        <Tooltip>
          <TooltipTrigger className="text-muted-foreground text-sm">
            {formatRelativeDate(date)}
          </TooltipTrigger>
          <TooltipContent>{date.toISOString()}</TooltipContent>
        </Tooltip>
      );
    },
  },
];
