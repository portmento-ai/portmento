"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { getCurrentTenantId, getCurrentUserId } from "@/lib/auth";
import { createAgentSchema, type CreateAgentInput } from "@/lib/validators/agent";
import type { ActionResult } from "@/types/actions";
import type { Agent } from "@prisma/client";
import { generateNanoId } from "@/lib/utils";

export async function getAgents() {
  const tenantId = await getCurrentTenantId();
  return db.agent.findMany({
    where: { tenantId },
    orderBy: { updatedAt: "desc" },
    include: {
      createdBy: { select: { fullName: true } },
    },
  });
}

export async function getAgent(nanoId: string) {
  const tenantId = await getCurrentTenantId();
  return db.agent.findUnique({
    where: { tenantId_nano_id: { tenantId, nano_id: nanoId } },
    include: {
      createdBy: { select: { fullName: true, email: true } },
    },
  });
}

export async function getAgentWithSkills(nanoId: string) {
  const tenantId = await getCurrentTenantId();
  const agent = await db.agent.findUnique({
    where: { tenantId_nano_id: { tenantId, nano_id: nanoId } },
    include: {
      createdBy: { select: { fullName: true, email: true } },
    },
  });

  const skills = await db.skill.findMany({
    where: { tenantId, isActive: true },
    select: {
      nano_id: true,
      name: true,
      description: true,
      contentType: true,
    },
    orderBy: { name: "asc" },
  });

  return { agent, skills };
}

export async function createAgent(
  input: CreateAgentInput
): Promise<ActionResult<Agent>> {
  try {
    const tenantId = await getCurrentTenantId();
    const userId = await getCurrentUserId();
    const validated = createAgentSchema.parse(input);

    // Check for existing name
    const existingName = await db.agent.findFirst({
      where: { tenantId, name: validated.name },
    });
    if (existingName) {
      return { success: false, error: "An agent with this name already exists" };
    }

    const agent = await db.agent.create({
      data: {
        tenantId,
        createdById: userId,
        nano_id: generateNanoId(),
        name: validated.name,
        description: validated.description || null,
        systemPrompt: validated.systemPrompt,
        isActive: validated.isActive,
      },
    });

    revalidatePath("/agents");
    return { success: true, data: agent };
  } catch (error) {
    if (error instanceof Error) {
      return { success: false, error: error.message };
    }
    return { success: false, error: "Failed to create agent" };
  }
}

export async function updateAgent(
  nanoId: string,
  input: Partial<CreateAgentInput>
): Promise<ActionResult<Agent>> {
  try {
    const tenantId = await getCurrentTenantId();

    const agent = await db.agent.update({
      where: { tenantId_nano_id: { tenantId, nano_id: nanoId } },
      data: { ...input, version: { increment: 1 } },
    });

    revalidatePath("/agents");
    revalidatePath(`/agents/${nanoId}`);
    return { success: true, data: agent };
  } catch (error) {
    if (error instanceof Error) {
      return { success: false, error: error.message };
    }
    return { success: false, error: "Failed to update agent" };
  }
}

export async function updateAgentModel(
  nanoId: string,
  model: string | null,
  modelProvider: string | null
): Promise<ActionResult<Agent>> {
  try {
    const tenantId = await getCurrentTenantId();
    const agent = await db.agent.update({
      where: { tenantId_nano_id: { tenantId, nano_id: nanoId } },
      data: { model, modelProvider, version: { increment: 1 } },
    });

    revalidatePath("/agents");
    revalidatePath(`/agents/${nanoId}`);
    return { success: true, data: agent };
  } catch (error) {
    if (error instanceof Error) {
      return { success: false, error: error.message };
    }
    return { success: false, error: "Failed to update model" };
  }
}

export async function deleteAgent(nanoId: string): Promise<ActionResult<void>> {
  try {
    const tenantId = await getCurrentTenantId();
    await db.agent.delete({
      where: { tenantId_nano_id: { tenantId, nano_id: nanoId } },
    });

    revalidatePath("/agents");
    return { success: true, data: undefined };
  } catch (error) {
    if (error instanceof Error) {
      return { success: false, error: error.message };
    }
    return { success: false, error: "Failed to delete agent" };
  }
}
