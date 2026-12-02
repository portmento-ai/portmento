"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { getCurrentTenantId, getCurrentUserId } from "@/lib/auth";
import {
  createAuthProviderSchema,
  updateAuthProviderSchema,
  type CreateAuthProviderInput,
  type UpdateAuthProviderInput,
} from "@/lib/validators/auth-provider";
import type { ActionResult } from "@/types/actions";
import type { tenant_auth_providers } from "@prisma/client";
import { generateNanoId } from "@/lib/utils";

export async function getAuthProviders(): Promise<tenant_auth_providers[]> {
  const tenantId = await getCurrentTenantId();
  return db.tenant_auth_providers.findMany({
    where: { tenant_id: tenantId },
    orderBy: { created_at: "desc" },
  });
}

export async function getAuthProvider(nanoId: string): Promise<tenant_auth_providers | null> {
  const tenantId = await getCurrentTenantId();
  return db.tenant_auth_providers.findUnique({
    where: { nano_id: nanoId },
  });
}

export async function createAuthProvider(
  input: CreateAuthProviderInput
): Promise<ActionResult<tenant_auth_providers>> {
  try {
    const tenantId = await getCurrentTenantId();
    const userId = await getCurrentUserId();
    const validated = createAuthProviderSchema.parse(input);

    const existingName = await db.tenant_auth_providers.findFirst({
      where: { tenant_id: tenantId, name: validated.name },
    });
    if (existingName) {
      return { success: false, error: "An auth provider with this name already exists" };
    }

    const provider = await db.tenant_auth_providers.create({
      data: {
        tenant_id: tenantId,
        created_by: userId,
        nano_id: generateNanoId(),
        name: validated.name,
        provider_type: validated.provider_type,
        issuer_url: validated.issuer_url,
        jwks_url: validated.jwks_url || null,
        audience: validated.audience || null,
        authorized_algs: validated.authorized_algs,
        subject_claim: validated.subject_claim,
        email_claim: validated.email_claim,
        name_claim: validated.name_claim,
        tenant_claim: validated.tenant_claim || null,
        tenant_claim_value: validated.tenant_claim_value || null,
        is_active: validated.is_active,
      },
    });

    revalidatePath("/client/providers");
    return { success: true, data: provider };
  } catch (error) {
    if (error instanceof Error) {
      return { success: false, error: error.message };
    }
    return { success: false, error: "Failed to create auth provider" };
  }
}

export async function updateAuthProvider(
  nanoId: string,
  input: UpdateAuthProviderInput
): Promise<ActionResult<tenant_auth_providers>> {
  try {
    const validated = updateAuthProviderSchema.parse(input);

    const provider = await db.tenant_auth_providers.update({
      where: { nano_id: nanoId },
      data: validated,
    });

    revalidatePath("/client/providers");
    revalidatePath(`/client/providers/${nanoId}`);
    return { success: true, data: provider };
  } catch (error) {
    if (error instanceof Error) {
      return { success: false, error: error.message };
    }
    return { success: false, error: "Failed to update auth provider" };
  }
}

export async function deleteAuthProvider(nanoId: string): Promise<ActionResult<void>> {
  try {
    await db.tenant_auth_providers.delete({
      where: { nano_id: nanoId },
    });

    revalidatePath("/client/providers");
    return { success: true, data: undefined };
  } catch (error) {
    if (error instanceof Error) {
      return { success: false, error: error.message };
    }
    return { success: false, error: "Failed to delete auth provider" };
  }
}
