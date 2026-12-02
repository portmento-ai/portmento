export const dynamic = "force-dynamic";

import { getSessions } from "@/lib/actions/chat-sessions";
import { PageHeader, PageContainer } from "@/components/layout/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { ChatSessionsList } from "./_components/chat-sessions-list";
import { RefreshButton } from "@/components/shared/refresh-button";
import { MessageSquare } from "lucide-react";

export default async function SessionsPage() {
  const sessions = await getSessions();

  return (
    <PageContainer>
      <PageHeader
        title="Chat Sessions"
        description="View agent conversation sessions and their history"
        actions={<RefreshButton />}
      />
      {sessions.length === 0 ? (
        <EmptyState
          icon={MessageSquare}
          title="No sessions yet"
          description="Chat sessions will appear here once users start conversations with agents."
        />
      ) : (
        <ChatSessionsList sessions={sessions} />
      )}
    </PageContainer>
  );
}
