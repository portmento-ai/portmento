"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { getCurrentTenantId } from "@/lib/auth";
import { createUserSchema, type CreateUserInput } from "@/lib/validators/user";
import type { ActionResult } from "@/types/actions";
import type { User } from "@prisma/client";
import { generateNanoId } from "@/lib/utils";

export async function getUsers(): Promise<User[]> {
  const tenantId = await getCurrentTenantId();
  return db.user.findMany({
    where: { tenantId },
    orderBy: { createdAt: "desc" },
  });
}

export async function getUser(nanoId: string): Promise<User | null> {
  const tenantId = await getCurrentTenantId();
  return db.user.findUnique({
    where: { tenantId_nano_id: { tenantId, nano_id: nanoId } },
  });
}

export async function getUserWithRuns(nanoId: string) {
  const tenantId = await getCurrentTenantId();
  const user = await db.user.findUnique({
    where: { tenantId_nano_id: { tenantId, nano_id: nanoId } },
  });

  if (!user) return null;

  const recentRuns = await db.toolRun.findMany({
    where: { admin_user_id: user.id, tenantId },
    orderBy: { startedAt: "desc" },
    take: 10,
    include: {
      tool: { select: { nano_id: true, name: true, displayName: true } },
    },
  });

  return { user, recentRuns };
}

export async function createUser(
  input: CreateUserInput
): Promise<ActionResult<User>> {
  try {
    const tenantId = await getCurrentTenantId();
    const validated = createUserSchema.parse(input);

    // Check for existing email
    const existingEmail = await db.user.findFirst({
      where: { tenantId, email: validated.email },
    });
    if (existingEmail) {
      return { success: false, error: "A user with this email already exists" };
    }

    const user = await db.user.create({
      data: {
        ...validated,
        nano_id: generateNanoId(),
        tenantId,
      },
    });

    revalidatePath("/users");
    return { success: true, data: user };
  } catch (error) {
    if (error instanceof Error) {
      return { success: false, error: error.message };
    }
    return { success: false, error: "Failed to create user" };
  }
}

export async function updateUser(
  nanoId: string,
  input: Partial<CreateUserInput>
): Promise<ActionResult<User>> {
  try {
    const tenantId = await getCurrentTenantId();
    const user = await db.user.update({
      where: { tenantId_nano_id: { tenantId, nano_id: nanoId } },
      data: input,
    });

    revalidatePath("/users");
    revalidatePath(`/users/${nanoId}`);
    return { success: true, data: user };
  } catch (error) {
    if (error instanceof Error) {
      return { success: false, error: error.message };
    }
    return { success: false, error: "Failed to update user" };
  }
}

export async function deleteUser(nanoId: string): Promise<ActionResult<void>> {
  try {
    const tenantId = await getCurrentTenantId();
    await db.user.delete({
      where: { tenantId_nano_id: { tenantId, nano_id: nanoId } },
    });

    revalidatePath("/users");
    return { success: true, data: undefined };
  } catch (error) {
    if (error instanceof Error) {
      return { success: false, error: error.message };
    }
    return { success: false, error: "Failed to delete user" };
  }
}
