import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const session = await db.agentSession.findUnique({
    where: { sessionId: id },
  });

  if (!session) {
    return NextResponse.json({ error: "Session not found" }, { status: 404 });
  }

  return NextResponse.json({
    sessionId: session.sessionId,
    sessionType: session.sessionType,
    agentId: session.agentId,
    teamId: session.teamId,
    workflowId: session.workflowId,
    userId: session.userId,
    runs: session.runs,
    metadata: session.metadata,
    summary: session.summary,
    createdAt: Number(session.createdAt),
    updatedAt: session.updatedAt ? Number(session.updatedAt) : null,
  });
}
