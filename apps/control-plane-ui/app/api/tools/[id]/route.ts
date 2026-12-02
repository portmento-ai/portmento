import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentTenantId } from "@/lib/auth";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const tenantId = await getCurrentTenantId();

    const tool = await db.toolDefinition.findUnique({
      where: { tenantId_nano_id: { tenantId, nano_id: id } },
      include: {
        createdBy: { select: { nano_id: true, fullName: true, email: true } },
        bindings: {
          where: { isActive: true },
          select: {
            nano_id: true,
            httpMethod: true,
            pathTemplate: true,
            isActive: true,
            connection: { select: { nano_id: true, name: true, connectionType: true } },
          },
          orderBy: { createdAt: "desc" },
        },
      },
    });

    if (!tool || tool.isDeleted) {
      return NextResponse.json({ error: "Tool not found" }, { status: 404 });
    }

    return NextResponse.json({
      id: tool.nano_id,
      name: tool.name,
      displayName: tool.displayName,
      description: tool.description,
      categories: tool.categories,
      effect: tool.effect,
      confirmationPolicy: tool.confirmationPolicy,
      isActive: tool.isActive,
      inputSchema: tool.inputSchema,
      outputSchema: tool.outputSchema,
      createdAt: tool.createdAt,
      updatedAt: tool.updatedAt,
      createdBy: tool.createdBy
        ? { id: tool.createdBy.nano_id, fullName: tool.createdBy.fullName, email: tool.createdBy.email }
        : null,
      activeBindings: tool.bindings.map((b) => ({
        id: b.nano_id,
        httpMethod: b.httpMethod,
        pathTemplate: b.pathTemplate,
        connection: {
          id: b.connection.nano_id,
          name: b.connection.name,
          connectionType: b.connection.connectionType,
        },
      })),
    });
  } catch (error) {
    if (error instanceof Error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    return NextResponse.json({ error: "Failed to fetch tool" }, { status: 500 });
  }
}
