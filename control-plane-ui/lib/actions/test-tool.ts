"use server";

import { db } from "@/lib/db";
import { getCurrentTenantId, getCurrentUserId } from "@/lib/auth";
import type { ActionResult } from "@/types/actions";

export async function getToolsForTest() {
  const tenantId = await getCurrentTenantId();
  return db.toolDefinition.findMany({
    where: { tenantId, isDeleted: false, isActive: true },
    select: {
      id: true,
      name: true,
      displayName: true,
      description: true,
      inputSchema: true,
      bindings: {
        where: { isActive: true },
        select: {
          nano_id: true,
          connection: {
            select: {
              nano_id: true,
              name: true,
              connectionType: true,
            },
          },
        },
        take: 1,
      },
    },
    orderBy: { name: "asc" },
  });
}

export async function getBindingForTest(nanoId: string) {
  const tenantId = await getCurrentTenantId();
  return db.toolBinding.findFirst({
    where: { nano_id: nanoId, tenantId },
    include: {
      tool: {
        select: {
          id: true,
          name: true,
          displayName: true,
          description: true,
          inputSchema: true,
        },
      },
      connection: {
        select: {
          nano_id: true,
          name: true,
          connectionType: true,
        },
      },
    },
  });
}

interface RunToolResult {
  runId: number;
  status: string;
  latencyMs: number | null;
  responsePayload: unknown;
  errorCode: string | null;
  errorMessage: string | null;
}

export async function runTool(
  toolId: number,
  payload: unknown
): Promise<ActionResult<RunToolResult>> {
  try {
    const tenantId = await getCurrentTenantId();
    const userId = await getCurrentUserId();

    // Get tool and active binding
    const tool = await db.toolDefinition.findFirst({
      where: { id: toolId, tenantId },
      include: {
        bindings: {
          where: { isActive: true },
          take: 1,
        },
      },
    });

    if (!tool) {
      return { success: false, error: "Tool not found" };
    }

    const binding = tool.bindings[0];

    // Create a tool run record
    const startedAt = new Date();
    const { generateNanoId } = await import("@/lib/utils");
    const nanoId = generateNanoId();

    // Simulate execution (in a real app, this would call the actual tool)
    const simulatedLatency = Math.floor(Math.random() * 1000) + 100;
    await new Promise((resolve) => setTimeout(resolve, simulatedLatency));

    // Simulate response (50% success, 50% various results)
    const random = Math.random();
    let status: string;
    let responsePayload: unknown = null;
    let errorCode: string | null = null;
    let errorMessage: string | null = null;

    if (random < 0.7) {
      status = "succeeded";
      responsePayload = {
        success: true,
        data: {
          message: "Tool executed successfully",
          timestamp: new Date().toISOString(),
          input: payload,
        },
      };
    } else if (random < 0.85) {
      status = "failed";
      errorCode = "EXECUTION_ERROR";
      errorMessage = "Simulated error for testing purposes";
      responsePayload = {
        success: false,
        error: errorMessage,
      };
    } else {
      status = "blocked";
      errorCode = "BLOCKED";
      errorMessage = "Tool execution was blocked by policy";
    }

    const run = await db.toolRun.create({
      data: {
        tenantId,
        nano_id: nanoId,
        admin_user_id: userId,
        toolDefinitionId: toolId,
        toolBindingId: binding?.id || null,
        toolName: tool.name,
        toolDefinitionVersion: tool.version,
        toolBindingVersion: binding?.version || null,
        status,
        startedAt,
        finishedAt: new Date(),
        latencyMs: simulatedLatency,
        requestPayload: payload as object,
        responsePayload: responsePayload as object,
        errorCode,
        errorMessage,
      },
    });

    return {
      success: true,
      data: {
        runId: run.id,
        status: run.status,
        latencyMs: run.latencyMs,
        responsePayload: run.responsePayload,
        errorCode: run.errorCode,
        errorMessage: run.errorMessage,
      },
    };
  } catch (error) {
    if (error instanceof Error) {
      return { success: false, error: error.message };
    }
    return { success: false, error: "Failed to run tool" };
  }
}
