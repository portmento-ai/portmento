"use client";

import { ColumnDef } from "@tanstack/react-table";
import type { end_users, end_user_identities } from "@prisma/client";
import { Badge } from "@/components/ui/badge";
import { DataTableColumnHeader } from "@/components/data-table/column-header";
import { formatRelativeDate } from "@/lib/utils";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

type EndUserWithIdentities = end_users & {
  end_user_identities: end_user_identities[];
};

export const columns: ColumnDef<EndUserWithIdentities>[] = [
  {
    accessorKey: "email",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Email" />
    ),
    cell: ({ row }) => {
      const email = row.getValue("email") as string | null;
      return email ? (
        <span className="font-medium">{email}</span>
      ) : (
        <span className="text-muted-foreground">—</span>
      );
    },
  },
  {
    accessorKey: "full_name",
    header: "Name",
    cell: ({ row }) => {
      const name = row.getValue("full_name") as string | null;
      return name ? <span>{name}</span> : <span className="text-muted-foreground">—</span>;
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
    id: "identities_count",
    header: "Identities",
    cell: ({ row }) => {
      const count = row.original.end_user_identities.length;
      return <Badge variant="outline">{count}</Badge>;
    },
  },
  {
    id: "last_seen_at",
    header: "Last Seen",
    cell: ({ row }) => {
      const identities = row.original.end_user_identities;
      const lastSeenDates = identities
        .map((i) => i.last_seen_at)
        .filter(Boolean) as Date[];

      if (lastSeenDates.length === 0) {
        return <span className="text-muted-foreground">—</span>;
      }

      const latest = new Date(Math.max(...lastSeenDates.map((d) => new Date(d).getTime())));
      return (
        <Tooltip>
          <TooltipTrigger className="text-muted-foreground text-sm">
            {formatRelativeDate(latest)}
          </TooltipTrigger>
          <TooltipContent>{latest.toISOString()}</TooltipContent>
        </Tooltip>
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
