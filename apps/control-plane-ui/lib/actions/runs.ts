"use server";

import { db } from "@/lib/db";
import { getCurrentTenantId } from "@/lib/auth";

export async function getRuns(filters?: {
  status?: string[];
  toolId?: number;
  search?: string;
}) {
  const tenantId = await getCurrentTenantId();

  const where: Record<string, unknown> = { tenantId };

  if (filters?.status && filters.status.length > 0) {
    where.status = { in: filters.status };
  }

  if (filters?.toolId) {
    where.toolDefinitionId = filters.toolId;
  }

  if (filters?.search) {
    where.OR = [
      { traceId: { contains: filters.search, mode: "insensitive" } },
      { correlationId: { contains: filters.search, mode: "insensitive" } },
    ];
  }

  return db.toolRun.findMany({
    where,
    orderBy: { startedAt: "desc" },
    take: 100,
    include: {
      tool: { select: { nano_id: true, name: true, displayName: true } },
      users: { select: { nano_id: true, email: true, fullName: true } },
      binding: { select: { nano_id: true } },
    },
  });
}

export async function getRun(id: number) {
  const tenantId = await getCurrentTenantId();
  return db.toolRun.findFirst({
    where: { id, tenantId },
    include: {
      tool: { select: { nano_id: true, name: true, displayName: true } },
      users: { select: { nano_id: true, email: true, fullName: true } },
      binding: {
        select: {
          nano_id: true,
          connection: { select: { nano_id: true, name: true, connectionType: true } },
        },
      },
    },
  });
}
