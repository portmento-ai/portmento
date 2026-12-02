"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { createTenantSchema, type CreateTenantInput } from "@/lib/validators/tenant";
import type { ActionResult } from "@/types/actions";
import type { Tenant } from "@prisma/client";
import { generateNanoId } from "@/lib/utils";

export async function getTenants(): Promise<Tenant[]> {
  return db.tenant.findMany({
    orderBy: { createdAt: "desc" },
  });
}

export async function getTenant(nanoId: string): Promise<Tenant | null> {
  return db.tenant.findUnique({
    where: { nano_id: nanoId },
  });
}

export async function getTenantStats(tenantId: number) {
  const [usersCount, toolsCount, agentsCount, recentRuns] = await Promise.all([
    db.user.count({ where: { tenantId } }),
    db.toolDefinition.count({ where: { tenantId, isDeleted: false } }),
    db.agent.count({ where: { tenantId } }),
    db.toolRun.findMany({
      where: { tenantId },
      orderBy: { startedAt: "desc" },
      take: 5,
      include: {
        tool: { select: { nano_id: true, name: true, displayName: true } },
        users: { select: { email: true, fullName: true } },
      },
    }),
  ]);

  return {
    usersCount,
    toolsCount,
    agentsCount,
    recentRuns,
  };
}

export async function createTenant(
  input: CreateTenantInput
): Promise<ActionResult<Tenant>> {
  try {
    const validated = createTenantSchema.parse(input);

    // Check for existing slug
    const existingSlug = await db.tenant.findUnique({
      where: { slug: validated.slug },
    });
    if (existingSlug) {
      return { success: false, error: "A tenant with this slug already exists" };
    }

    const tenant = await db.tenant.create({
      data: {
        ...validated,
        nano_id: generateNanoId(),
      },
    });

    revalidatePath("/tenants");
    return { success: true, data: tenant };
  } catch (error) {
    if (error instanceof Error) {
      return { success: false, error: error.message };
    }
    return { success: false, error: "Failed to create tenant" };
  }
}

export async function updateTenant(
  nanoId: string,
  input: Partial<CreateTenantInput>
): Promise<ActionResult<Tenant>> {
  try {
    const tenant = await db.tenant.update({
      where: { nano_id: nanoId },
      data: input,
    });

    revalidatePath("/tenants");
    revalidatePath(`/tenants/${nanoId}`);
    return { success: true, data: tenant };
  } catch (error) {
    if (error instanceof Error) {
      return { success: false, error: error.message };
    }
    return { success: false, error: "Failed to update tenant" };
  }
}

export async function deleteTenant(nanoId: string): Promise<ActionResult<void>> {
  try {
    await db.tenant.delete({ where: { nano_id: nanoId } });
    revalidatePath("/tenants");
    return { success: true, data: undefined };
  } catch (error) {
    if (error instanceof Error) {
      return { success: false, error: error.message };
    }
    return { success: false, error: "Failed to delete tenant" };
  }
}
