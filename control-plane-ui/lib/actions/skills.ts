"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { getCurrentTenantId, getCurrentUserId } from "@/lib/auth";
import { createSkillSchema, type CreateSkillInput } from "@/lib/validators/skill";
import type { ActionResult } from "@/types/actions";
import type { Skill } from "@prisma/client";
import { generateNanoId } from "@/lib/utils";

export async function getSkills() {
  const tenantId = await getCurrentTenantId();
  return db.skill.findMany({
    where: { tenantId },
    orderBy: { updatedAt: "desc" },
  });
}

export async function getSkill(nanoId: string) {
  const tenantId = await getCurrentTenantId();
  return db.skill.findUnique({
    where: { tenantId_nano_id: { tenantId, nano_id: nanoId } },
    include: {
      createdBy: { select: { fullName: true, email: true } },
    },
  });
}

export async function createSkill(
  input: CreateSkillInput
): Promise<ActionResult<Skill>> {
  try {
    const tenantId = await getCurrentTenantId();
    const userId = await getCurrentUserId();
    const validated = createSkillSchema.parse(input);

    // Check for existing name
    const existingName = await db.skill.findFirst({
      where: { tenantId, name: validated.name },
    });
    if (existingName) {
      return { success: false, error: "A skill with this name already exists" };
    }

    const skill = await db.skill.create({
      data: {
        tenantId,
        createdById: userId,
        nano_id: generateNanoId(),
        name: validated.name,
        description: validated.description || null,
        content: validated.content,
        contentType: validated.contentType,
        enforceAllowedTools: validated.enforceAllowedTools,
        isActive: validated.isActive,
      },
    });

    revalidatePath("/skills");
    return { success: true, data: skill };
  } catch (error) {
    if (error instanceof Error) {
      return { success: false, error: error.message };
    }
    return { success: false, error: "Failed to create skill" };
  }
}

export async function updateSkill(
  nanoId: string,
  input: Partial<CreateSkillInput>
): Promise<ActionResult<Skill>> {
  try {
    const tenantId = await getCurrentTenantId();

    const skill = await db.skill.update({
      where: { tenantId_nano_id: { tenantId, nano_id: nanoId } },
      data: { ...input, version: { increment: 1 } },
    });

    revalidatePath("/skills");
    revalidatePath(`/skills/${nanoId}`);
    return { success: true, data: skill };
  } catch (error) {
    if (error instanceof Error) {
      return { success: false, error: error.message };
    }
    return { success: false, error: "Failed to update skill" };
  }
}

export async function deleteSkill(nanoId: string): Promise<ActionResult<void>> {
  try {
    const tenantId = await getCurrentTenantId();
    await db.skill.delete({
      where: { tenantId_nano_id: { tenantId, nano_id: nanoId } },
    });

    revalidatePath("/skills");
    return { success: true, data: undefined };
  } catch (error) {
    if (error instanceof Error) {
      return { success: false, error: error.message };
    }
    return { success: false, error: "Failed to delete skill" };
  }
}
