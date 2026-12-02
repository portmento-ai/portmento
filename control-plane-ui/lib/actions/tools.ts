"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { getCurrentTenantId, getCurrentUserId } from "@/lib/auth";
import { createToolSchema, type CreateToolInput } from "@/lib/validators/tool";
import type { ActionResult } from "@/types/actions";
import type { ToolDefinition } from "@prisma/client";
import { Prisma } from "@prisma/client";
import { generateNanoId } from "@/lib/utils";

export async function getTools(): Promise<ToolDefinition[]> {
  const tenantId = await getCurrentTenantId();
  return db.toolDefinition.findMany({
    where: { tenantId },
    orderBy: { createdAt: "desc" },
  });
}

export async function getTool(nanoId: string) {
  const tenantId = await getCurrentTenantId();
  return db.toolDefinition.findUnique({
    where: { tenantId_nano_id: { tenantId, nano_id: nanoId } },
    include: {
      createdBy: { select: { fullName: true, email: true } },
    },
  });
}

export async function getToolWithBindings(nanoId: string) {
  const tenantId = await getCurrentTenantId();
  return db.toolDefinition.findUnique({
    where: { tenantId_nano_id: { tenantId, nano_id: nanoId } },
    include: {
      createdBy: { select: { fullName: true, email: true } },
      bindings: {
        include: {
          connection: { select: { nano_id: true, name: true, connectionType: true } },
        },
        orderBy: { createdAt: "desc" },
      },
    },
  });
}

export async function getToolRuns(nanoId: string) {
  const tenantId = await getCurrentTenantId();
  const tool = await db.toolDefinition.findUnique({
    where: { tenantId_nano_id: { tenantId, nano_id: nanoId } },
    select: { id: true },
  });
  if (!tool) return [];
  return db.toolRun.findMany({
    where: { toolDefinitionId: tool.id, tenantId },
    orderBy: { startedAt: "desc" },
    take: 20,
    include: {
      users: { select: { nano_id: true, email: true, fullName: true } },
      binding: { select: { nano_id: true } },
    },
  });
}

export async function createTool(
  input: CreateToolInput
): Promise<ActionResult<ToolDefinition>> {
  try {
    const tenantId = await getCurrentTenantId();
    const userId = await getCurrentUserId();
    const validated = createToolSchema.parse(input);

    // Check for existing name
    const existingName = await db.toolDefinition.findFirst({
      where: { tenantId, name: validated.name },
    });
    if (existingName) {
      return { success: false, error: "A tool with this name already exists" };
    }

    // Parse JSON fields
    let inputSchema;
    let outputSchema = null;

    try {
      inputSchema = JSON.parse(validated.inputSchema);
    } catch {
      return { success: false, error: "Invalid JSON for input schema" };
    }

    if (validated.outputSchema) {
      try {
        outputSchema = JSON.parse(validated.outputSchema);
      } catch {
        return { success: false, error: "Invalid JSON for output schema" };
      }
    }

    // Parse categories
    const categories = validated.categories
      ? validated.categories.split(",").map((c) => c.trim()).filter(Boolean)
      : [];

    const tool = await db.toolDefinition.create({
      data: {
        tenantId,
        createdById: userId,
        nano_id: generateNanoId(),
        name: validated.name,
        displayName: validated.displayName,
        description: validated.description,
        categories,
        effect: validated.effect,
        confirmationPolicy: validated.confirmationPolicy,
        isActive: validated.isActive,
        inputSchema,
        outputSchema,
      },
    });

    revalidatePath("/tools");
    return { success: true, data: tool };
  } catch (error) {
    if (error instanceof Error) {
      return { success: false, error: error.message };
    }
    return { success: false, error: "Failed to create tool" };
  }
}

export async function updateTool(
  nanoId: string,
  input: Partial<CreateToolInput>
): Promise<ActionResult<ToolDefinition>> {
  try {
    const tenantId = await getCurrentTenantId();

    let inputSchema = undefined;
    let outputSchema = undefined;
    let categories = undefined;

    if (input.inputSchema !== undefined) {
      try {
        inputSchema = JSON.parse(input.inputSchema);
      } catch {
        return { success: false, error: "Invalid JSON for input schema" };
      }
    }

    if (input.outputSchema !== undefined) {
      if (input.outputSchema) {
        try {
          outputSchema = JSON.parse(input.outputSchema);
        } catch {
          return { success: false, error: "Invalid JSON for output schema" };
        }
      } else {
        outputSchema = null;
      }
    }

    if (input.categories !== undefined) {
      categories = input.categories
        ? input.categories.split(",").map((c) => c.trim()).filter(Boolean)
        : [];
    }

    const tool = await db.toolDefinition.update({
      where: { tenantId_nano_id: { tenantId, nano_id: nanoId } },
      data: { ...input, inputSchema, outputSchema, categories, version: { increment: 1 } },
    });

    revalidatePath("/tools");
    revalidatePath(`/tools/${nanoId}`);
    return { success: true, data: tool };
  } catch (error) {
    if (error instanceof Error) {
      return { success: false, error: error.message };
    }
    return { success: false, error: "Failed to update tool" };
  }
}

function toJsonValue(val: object | null | undefined): Prisma.InputJsonValue | typeof Prisma.DbNull | undefined {
  if (val === undefined) return undefined;
  if (val === null) return Prisma.DbNull;
  return val as Prisma.InputJsonValue;
}

export async function updateToolSchemas(
  nanoId: string,
  schemas: {
    upstreamSchema?: object | null;
    outputSchema?: object | null;
    mappingSchema?: object | null;
  }
): Promise<ActionResult<ToolDefinition>> {
  try {
    const tenantId = await getCurrentTenantId();
    const tool = await db.toolDefinition.update({
      where: { tenantId_nano_id: { tenantId, nano_id: nanoId } },
      data: {
        upstreamSchema: toJsonValue(schemas.upstreamSchema),
        outputSchema: toJsonValue(schemas.outputSchema),
        mappingSchema: toJsonValue(schemas.mappingSchema),
        version: { increment: 1 },
      },
    });
    revalidatePath("/tools");
    revalidatePath(`/tools/${nanoId}`);
    return { success: true, data: tool };
  } catch (error) {
    if (error instanceof Error) {
      return { success: false, error: error.message };
    }
    return { success: false, error: "Failed to update schemas" };
  }
}

export async function deleteTool(nanoId: string): Promise<ActionResult<void>> {
  try {
    const tenantId = await getCurrentTenantId();
    await db.toolDefinition.update({
      where: { tenantId_nano_id: { tenantId, nano_id: nanoId } },
      data: { isDeleted: true, isActive: false },
    });

    revalidatePath("/tools");
    return { success: true, data: undefined };
  } catch (error) {
    if (error instanceof Error) {
      return { success: false, error: error.message };
    }
    return { success: false, error: "Failed to delete tool" };
  }
}
