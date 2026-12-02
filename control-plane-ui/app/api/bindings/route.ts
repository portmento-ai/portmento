import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentTenantId, getCurrentUserId } from "@/lib/auth";
import { generateNanoId } from "@/lib/utils";
import { z, ZodError } from "zod";

const createBindingApiSchema = z.object({
  // Accept nano_ids (external IDs) instead of internal integer PKs
  toolId: z.string().min(1, "toolId is required"),
  connectionId: z.string().min(1, "connectionId is required"),
  isActive: z.boolean().default(true),
  // HTTP
  httpMethod: z.enum(["GET", "POST", "PUT", "PATCH", "DELETE"]).optional(),
  pathTemplate: z.string().optional(),
  timeoutMs: z.number().int().positive().optional(),
  // MCP
  mcpToolName: z.string().optional(),
  // SQL
  sqlQuery: z.string().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const validated = createBindingApiSchema.parse(body);

    const tenantId = await getCurrentTenantId();
    const userId = await getCurrentUserId();

    // Resolve nano_ids to internal PKs
    const tool = await db.toolDefinition.findUnique({
      where: { tenantId_nano_id: { tenantId, nano_id: validated.toolId } },
      select: { id: true },
    });
    if (!tool) {
      return NextResponse.json({ error: "Tool not found" }, { status: 404 });
    }

    const connection = await db.integrationConnection.findUnique({
      where: { tenantId_nano_id: { tenantId, nano_id: validated.connectionId } },
      select: { id: true },
    });
    if (!connection) {
      return NextResponse.json({ error: "Connection not found" }, { status: 404 });
    }

    // If activating, deactivate any existing active binding for this tool
    if (validated.isActive) {
      await db.toolBinding.updateMany({
        where: { tenantId, toolDefinitionId: tool.id, isActive: true },
        data: { isActive: false },
      });
    }

    const binding = await db.toolBinding.create({
      data: {
        tenantId,
        createdById: userId,
        nano_id: generateNanoId(),
        toolDefinitionId: tool.id,
        integrationConnectionId: connection.id,
        isActive: validated.isActive,
        httpMethod: validated.httpMethod || null,
        pathTemplate: validated.pathTemplate || null,
        timeoutMs: validated.timeoutMs || null,
        mcpToolName: validated.mcpToolName || null,
        sqlQuery: validated.sqlQuery || null,
      },
    });

    return NextResponse.json(
      {
        id: binding.nano_id,
        toolId: validated.toolId,
        connectionId: validated.connectionId,
        isActive: binding.isActive,
        httpMethod: binding.httpMethod,
        pathTemplate: binding.pathTemplate,
        timeoutMs: binding.timeoutMs,
        createdAt: binding.createdAt,
      },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        { error: "Validation failed", details: error.flatten().fieldErrors },
        { status: 400 }
      );
    }
    if (error instanceof Error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    return NextResponse.json({ error: "Failed to create binding" }, { status: 500 });
  }
}
