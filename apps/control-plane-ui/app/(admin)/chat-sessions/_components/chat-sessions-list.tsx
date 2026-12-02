"use client";

import { useRouter } from "next/navigation";
import { DataTable } from "@/components/data-table/data-table";
import { columns, type SessionRow } from "./columns";

export function ChatSessionsList({ sessions }: { sessions: SessionRow[] }) {
  const router = useRouter();
  return (
    <DataTable
      columns={columns}
      data={sessions}
      searchKey="sessionId"
      searchPlaceholder="Search by session ID..."
      onRowClick={(row) => router.push(`/chat-sessions/${row.sessionId}`)}
    />
  );
}
