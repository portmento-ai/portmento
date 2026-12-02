"use server";

import { db } from "@/lib/db";
import { getCurrentTenantId } from "@/lib/auth";

export async function getEndUsers() {
  const tenantId = await getCurrentTenantId();
  return db.end_users.findMany({
    where: { tenant_id: tenantId },
    include: { end_user_identities: true },
    orderBy: { created_at: "desc" },
  });
}
