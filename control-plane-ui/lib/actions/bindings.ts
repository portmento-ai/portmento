"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { getCurrentTenantId, getCurrentUserId } from "@/lib/auth";
import { createBindingSchema, type CreateBindingInput } from "@/lib/validators/binding";
import type { ActionResult } from "@/types/actions";
import type { ToolBinding } from "@prisma/client";
import { generateNanoId } from "@/lib/utils";

export async function getBindings() {
  const tenantId = await getCurrentTenantId();
  return db.toolBinding.findMany({
    where: { tenantId },
    orderBy: { createdAt: "desc" },
    include: {
      tool: { select: { nano_id: true, name: true, displayName: true } },
      connection: { select: { nano_id: true, name: true, connectionType: true } },
    },
  });
}

export async function getBinding(nanoId: string) {
  const tenantId = await getCurrentTenantId();
  return db.toolBinding.findUnique({
    where: { tenantId_nano_id: { tenantId, nano_id: nanoId } },
    include: {
      tool: { select: { nano_id: true, name: true, displayName: true, inputSchema: true } },
      connection: { select: { nano_id: true, name: true, connectionType: true, baseUrl: true } },
      createdBy: { select: { fullName: true, email: true } },
    },
  });
}

export async function getToolsForBinding() {
  const tenantId = await getCurrentTenantId();
  return db.toolDefinition.findMany({
    where: { tenantId, isDeleted: false, isActive: true },
    select: {
      id: true,
      name: true,
      displayName: true,
      description: true,
      inputSchema: true,
    },
    orderBy: { name: "asc" },
  });
}

export async function getConnectionsForBinding() {
  const tenantId = await getCurrentTenantId();
  return db.integrationConnection.findMany({
    where: { tenantId, isActive: true },
    select: {
      id: true,
      name: true,
      connectionType: true,
      baseUrl: true,
    },
    orderBy: { name: "asc" },
  });
}

export async function createBinding(
  input: CreateBindingInput
): Promise<ActionResult<ToolBinding>> {
  try {
    const tenantId = await getCurrentTenantId();
    const userId = await getCurrentUserId();
    const validated = createBindingSchema.parse(input);

    // Check if tool already has an active binding
    if (validated.isActive) {
      const existingActiveBinding = await db.toolBinding.findFirst({
        where: {
          tenantId,
          toolDefinitionId: validated.toolDefinitionId,
          isActive: true,
        },
      });
      if (existingActiveBinding) {
        // Deactivate existing binding
        await db.toolBinding.update({
          where: { id: existingActiveBinding.id },
          data: { isActive: false },
        });
      }
    }

    const binding = await db.toolBinding.create({
      data: {
        tenantId,
        createdById: userId,
        nano_id: generateNanoId(),
        toolDefinitionId: validated.toolDefinitionId,
        integrationConnectionId: validated.integrationConnectionId,
        isActive: validated.isActive,
        httpMethod: validated.httpMethod || null,
        pathTemplate: validated.pathTemplate || null,
        timeoutMs: validated.timeoutMs || null,
        mcpToolName: validated.mcpToolName || null,
        sqlQuery: validated.sqlQuery || null,
      },
    });

    revalidatePath("/bindings");
    revalidatePath("/tools");
    return { success: true, data: binding };
  } catch (error) {
    if (error instanceof Error) {
      return { success: false, error: error.message };
    }
    return { success: false, error: "Failed to create binding" };
  }
}

export async function updateBinding(
  nanoId: string,
  input: Partial<CreateBindingInput>
): Promise<ActionResult<ToolBinding>> {
  try {
    const tenantId = await getCurrentTenantId();

    const binding = await db.toolBinding.update({
      where: { tenantId_nano_id: { tenantId, nano_id: nanoId } },
      data: { ...input, version: { increment: 1 } },
    });

    revalidatePath("/bindings");
    revalidatePath(`/bindings/${nanoId}`);
    return { success: true, data: binding };
  } catch (error) {
    if (error instanceof Error) {
      return { success: false, error: error.message };
    }
    return { success: false, error: "Failed to update binding" };
  }
}

export async function deleteBinding(nanoId: string): Promise<ActionResult<void>> {
  try {
    const tenantId = await getCurrentTenantId();
    await db.toolBinding.delete({
      where: { tenantId_nano_id: { tenantId, nano_id: nanoId } },
    });

    revalidatePath("/bindings");
    return { success: true, data: undefined };
  } catch (error) {
    if (error instanceof Error) {
      return { success: false, error: error.message };
    }
    return { success: false, error: "Failed to delete binding" };
  }
}
