"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { getCurrentTenantId, getCurrentUserId } from "@/lib/auth";
import {
  createPublishableKeySchema,
  updatePublishableKeySchema,
  type CreatePublishableKeyInput,
  type UpdatePublishableKeyInput,
} from "@/lib/validators/publishable-key";
import type { ActionResult } from "@/types/actions";
import { generateNanoId } from "@/lib/utils";

export type ClientIdWithAgent = Awaited<ReturnType<typeof getPublishableKeys>>[number];

function randomString(length: number): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  let result = "";
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

function generatePublishableKey(environment: string): string {
  const prefix = environment === "prod" ? "pk_live" : "pk_test";
  return `${prefix}_${randomString(24)}`;
}

export async function getPublishableKeys() {
  const tenantId = await getCurrentTenantId();
  return db.tenant_publishable_keys.findMany({
    where: { tenant_id: tenantId },
    orderBy: { created_at: "desc" },
    include: { agent: { select: { id: true, nano_id: true, name: true } } },
  });
}

export async function createPublishableKey(
  input: CreatePublishableKeyInput
): Promise<ActionResult<ClientIdWithAgent & { publishable_key: string }>> {
  try {
    const tenantId = await getCurrentTenantId();
    const userId = await getCurrentUserId();
    const validated = createPublishableKeySchema.parse(input);

    const publishableKey = generatePublishableKey(validated.environment);

    const key = await db.tenant_publishable_keys.create({
      data: {
        tenant_id: tenantId,
        created_by: userId,
        nano_id: generateNanoId(),
        publishable_key: publishableKey,
        name: validated.name || null,
        environment: validated.environment,
        expires_at: validated.expires_at || null,
        is_active: true,
        agent_id: validated.agent_id ?? null,
      },
      include: { agent: { select: { id: true, nano_id: true, name: true } } },
    });

    revalidatePath("/client/publishable-keys");
    return { success: true, data: key };
  } catch (error) {
    if (error instanceof Error) {
      return { success: false, error: error.message };
    }
    return { success: false, error: "Failed to create client ID" };
  }
}

export async function updatePublishableKey(
  id: number,
  input: UpdatePublishableKeyInput
): Promise<ActionResult<ClientIdWithAgent>> {
  try {
    const tenantId = await getCurrentTenantId();
    const validated = updatePublishableKeySchema.parse(input);

    const key = await db.tenant_publishable_keys.update({
      where: { id, tenant_id: tenantId },
      data: validated,
      include: { agent: { select: { id: true, nano_id: true, name: true } } },
    });

    revalidatePath("/client/publishable-keys");
    return { success: true, data: key };
  } catch (error) {
    if (error instanceof Error) {
      return { success: false, error: error.message };
    }
    return { success: false, error: "Failed to update client ID" };
  }
}

export async function togglePublishableKey(
  id: number,
  is_active: boolean
): Promise<ActionResult<ClientIdWithAgent>> {
  try {
    const tenantId = await getCurrentTenantId();
    const key = await db.tenant_publishable_keys.update({
      where: { id, tenant_id: tenantId },
      data: { is_active },
      include: { agent: { select: { id: true, nano_id: true, name: true } } },
    });

    revalidatePath("/client/publishable-keys");
    return { success: true, data: key };
  } catch (error) {
    if (error instanceof Error) {
      return { success: false, error: error.message };
    }
    return { success: false, error: "Failed to toggle client ID" };
  }
}

export async function deletePublishableKey(id: number): Promise<ActionResult<void>> {
  try {
    const tenantId = await getCurrentTenantId();
    await db.tenant_publishable_keys.delete({
      where: { id, tenant_id: tenantId },
    });

    revalidatePath("/client/publishable-keys");
    return { success: true, data: undefined };
  } catch (error) {
    if (error instanceof Error) {
      return { success: false, error: error.message };
    }
    return { success: false, error: "Failed to delete client ID" };
  }
}
