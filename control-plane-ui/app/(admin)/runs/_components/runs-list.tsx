"use client";

import { useState } from "react";
import type { ToolRun, ToolDefinition, User } from "@prisma/client";
import { DataTable } from "@/components/data-table/data-table";
import { columns } from "./columns";
import { RunDetailDrawer } from "./run-detail-drawer";

type RunWithRelations = ToolRun & {
  tool: Pick<ToolDefinition, "nano_id" | "name" | "displayName">;
  users: Pick<User, "nano_id" | "email" | "fullName"> | null;
  binding: { nano_id: string } | null;
};

interface RunsListProps {
  runs: RunWithRelations[];
}

export function RunsList({ runs }: RunsListProps) {
  const [selectedRunId, setSelectedRunId] = useState<number | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const handleRowClick = (run: RunWithRelations) => {
    setSelectedRunId(run.id);
    setDrawerOpen(true);
  };

  return (
    <>
      <DataTable
        columns={columns}
        data={runs}
        searchKey="traceId"
        searchPlaceholder="Search by trace ID..."
        onRowClick={handleRowClick}
      />
      <RunDetailDrawer
        runId={selectedRunId}
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
      />
    </>
  );
}
