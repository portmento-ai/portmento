"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { getCurrentTenantId, getCurrentUserId } from "@/lib/auth";
import { createConnectionSchema, type CreateConnectionInput } from "@/lib/validators/connection";
import type { ActionResult } from "@/types/actions";
import type { IntegrationConnection } from "@prisma/client";
import { generateNanoId } from "@/lib/utils";

export async function getConnections(): Promise<(IntegrationConnection & { createdBy: { fullName: string | null } | null })[]> {
  const tenantId = await getCurrentTenantId();
  return db.integrationConnection.findMany({
    where: { tenantId },
    orderBy: { createdAt: "desc" },
    include: {
      createdBy: { select: { fullName: true } },
    },
  });
}

export async function getConnection(nanoId: string) {
  const tenantId = await getCurrentTenantId();
  return db.integrationConnection.findUnique({
    where: { tenantId_nano_id: { tenantId, nano_id: nanoId } },
    include: {
      createdBy: { select: { fullName: true, email: true } },
      bindings: {
        where: { isActive: true },
        include: {
          tool: { select: { nano_id: true, name: true, displayName: true } },
        },
      },
    },
  });
}

export async function createConnection(
  input: CreateConnectionInput
): Promise<ActionResult<IntegrationConnection>> {
  try {
    const tenantId = await getCurrentTenantId();
    const userId = await getCurrentUserId();
    const validated = createConnectionSchema.parse(input);

    // Check for existing name
    const existingName = await db.integrationConnection.findFirst({
      where: { tenantId, name: validated.name },
    });
    if (existingName) {
      return { success: false, error: "A connection with this name already exists" };
    }

    // Parse JSON fields
    let defaultHeaders = {};
    let config = {};

    if (validated.defaultHeaders) {
      try {
        defaultHeaders = JSON.parse(validated.defaultHeaders);
      } catch {
        return { success: false, error: "Invalid JSON for default headers" };
      }
    }

    if (validated.config) {
      try {
        config = JSON.parse(validated.config);
      } catch {
        return { success: false, error: "Invalid JSON for config" };
      }
    }

    const connection = await db.integrationConnection.create({
      data: {
        tenantId,
        createdById: userId,
        nano_id: generateNanoId(),
        name: validated.name,
        connectionType: validated.connectionType,
        isActive: validated.isActive,
        baseUrl: validated.baseUrl || null,
        authMode: validated.authMode || "none",
        authHeaderName: validated.authHeaderName || "Authorization",
        authPrefix: validated.authPrefix || "Bearer",
        defaultTimeoutMs: validated.defaultTimeoutMs,
        defaultHeaders,
        config,
      },
    });

    revalidatePath("/connections");
    return { success: true, data: connection };
  } catch (error) {
    if (error instanceof Error) {
      return { success: false, error: error.message };
    }
    return { success: false, error: "Failed to create connection" };
  }
}

export async function updateConnection(
  nanoId: string,
  input: Partial<CreateConnectionInput>
): Promise<ActionResult<IntegrationConnection>> {
  try {
    const tenantId = await getCurrentTenantId();

    let defaultHeaders = undefined;
    let config = undefined;

    if (input.defaultHeaders !== undefined) {
      if (input.defaultHeaders) {
        try {
          defaultHeaders = JSON.parse(input.defaultHeaders);
        } catch {
          return { success: false, error: "Invalid JSON for default headers" };
        }
      } else {
        defaultHeaders = {};
      }
    }

    if (input.config !== undefined) {
      if (input.config) {
        try {
          config = JSON.parse(input.config);
        } catch {
          return { success: false, error: "Invalid JSON for config" };
        }
      } else {
        config = {};
      }
    }

    const connection = await db.integrationConnection.update({
      where: { tenantId_nano_id: { tenantId, nano_id: nanoId } },
      data: { ...input, defaultHeaders, config },
    });

    revalidatePath("/connections");
    revalidatePath(`/connections/${nanoId}`);
    return { success: true, data: connection };
  } catch (error) {
    if (error instanceof Error) {
      return { success: false, error: error.message };
    }
    return { success: false, error: "Failed to update connection" };
  }
}

export async function deleteConnection(nanoId: string): Promise<ActionResult<void>> {
  try {
    const tenantId = await getCurrentTenantId();
    await db.integrationConnection.delete({
      where: { tenantId_nano_id: { tenantId, nano_id: nanoId } },
    });

    revalidatePath("/connections");
    return { success: true, data: undefined };
  } catch (error) {
    if (error instanceof Error) {
      return { success: false, error: error.message };
    }
    return { success: false, error: "Failed to delete connection" };
  }
}
