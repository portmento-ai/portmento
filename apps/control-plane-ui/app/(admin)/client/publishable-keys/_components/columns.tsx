"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Copy, Check, Bot } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DataTableColumnHeader } from "@/components/data-table/column-header";
import { formatDate, formatRelativeDate, truncate } from "@/lib/utils";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { KeyActions } from "./key-actions";
import type { ClientIdWithAgent } from "@/lib/actions/publishable-keys";
import type { Agent } from "@prisma/client";
import { useCopy } from "@/lib/hooks/use-copy";

function CopyButton({ text }: { text: string }) {
  const { copied, copy } = useCopy();

  return (
    <Button
      variant="ghost"
      size="icon"
      className="h-6 w-6"
      onClick={(e) => {
        e.stopPropagation();
        copy(text);
      }}
    >
      {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
    </Button>
  );
}

function EnvironmentBadge({ env }: { env: string }) {
  const variantMap: Record<string, "default" | "warning" | "success"> = {
    dev: "default",
    staging: "warning",
    prod: "success",
  };
  return <Badge variant={variantMap[env] ?? "default"}>{env}</Badge>;
}

export function getColumns(agents: Agent[]): ColumnDef<ClientIdWithAgent>[] {
  return [
  {
    accessorKey: "name",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Name" />
    ),
    cell: ({ row }) => (
      <span className="font-medium">
        {row.getValue("name") || <span className="text-muted-foreground">—</span>}
      </span>
    ),
  },
  {
    accessorKey: "environment",
    header: "Environment",
    cell: ({ row }) => <EnvironmentBadge env={row.getValue("environment")} />,
  },
  {
    accessorKey: "publishable_key",
    header: "Client ID",
    cell: ({ row }) => {
      const key = row.getValue("publishable_key") as string;
      const truncated = truncate(key, 30);
      return (
        <div className="flex items-center gap-1">
          <Tooltip>
            <TooltipTrigger asChild>
              <code className="code-token-xs cursor-help">{truncated}</code>
            </TooltipTrigger>
            <TooltipContent>
              <code className="font-mono text-xs">{key}</code>
            </TooltipContent>
          </Tooltip>
          <CopyButton text={key} />
        </div>
      );
    },
  },
  {
    id: "agent",
    header: "Agent",
    cell: ({ row }) => {
      const agent = row.original.agent;
      if (!agent) return <span className="text-muted-foreground">—</span>;
      return (
        <div className="flex items-center gap-1.5">
          <Bot className="h-3.5 w-3.5 text-muted-foreground" />
          <span className="text-sm">{agent.name}</span>
        </div>
      );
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
    accessorKey: "expires_at",
    header: "Expires",
    cell: ({ row }) => {
      const date = row.getValue("expires_at") as Date | null;
      if (!date) return <span className="text-muted-foreground">Never</span>;
      return <span>{formatDate(date)}</span>;
    },
  },
  {
    accessorKey: "last_used_at",
    header: "Last Used",
    cell: ({ row }) => {
      const date = row.getValue("last_used_at") as Date | null;
      if (!date) return <span className="text-muted-foreground">—</span>;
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
  {
    id: "actions",
    cell: ({ row }) => <KeyActions keyItem={row.original} agents={agents} />,
  },
  ];
}
