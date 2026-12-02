import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentTenantId, getCurrentUserId } from "@/lib/auth";
import { createToolSchema } from "@/lib/validators/tool";
import { generateNanoId } from "@/lib/utils";
import { ZodError } from "zod";

function serializeTool(tool: {
  nano_id: string;
  name: string;
  displayName: string;
  description: string;
  categories: string[];
  effect: string;
  confirmationPolicy: string;
  isActive: boolean;
  isDeleted: boolean;
  inputSchema: unknown;
  outputSchema: unknown;
  createdAt: Date;
  updatedAt: Date | null;
}) {
  return {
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
  };
}

export async function GET() {
  try {
    const tenantId = await getCurrentTenantId();
    const tools = await db.toolDefinition.findMany({
      where: { tenantId, isDeleted: false },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ data: tools.map(serializeTool) });
  } catch (error) {
    if (error instanceof Error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    return NextResponse.json({ error: "Failed to fetch tools" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    // Accept inputSchema/outputSchema as either a JSON object or a string
    if (body.inputSchema && typeof body.inputSchema === "object") {
      body.inputSchema = JSON.stringify(body.inputSchema);
    }
    if (body.outputSchema && typeof body.outputSchema === "object") {
      body.outputSchema = JSON.stringify(body.outputSchema);
    }

    const validated = createToolSchema.parse(body);

    const tenantId = await getCurrentTenantId();
    const userId = await getCurrentUserId();

    const existing = await db.toolDefinition.findFirst({
      where: { tenantId, name: validated.name },
    });
    if (existing) {
      return NextResponse.json(
        { error: "A tool with this name already exists" },
        { status: 409 }
      );
    }

    let inputSchema: object;
    try {
      inputSchema = JSON.parse(validated.inputSchema);
    } catch {
      return NextResponse.json(
        { error: "inputSchema is not valid JSON" },
        { status: 400 }
      );
    }

    let outputSchema = null;
    if (validated.outputSchema) {
      try {
        outputSchema = JSON.parse(validated.outputSchema);
      } catch {
        return NextResponse.json(
          { error: "outputSchema is not valid JSON" },
          { status: 400 }
        );
      }
    }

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
        githubRef: validated.githubRef || null,
        isActive: validated.isActive,
        inputSchema,
        outputSchema,
      },
    });

    return NextResponse.json(
      {
        id: tool.nano_id,
        name: tool.name,
        displayName: tool.displayName,
        description: tool.description,
        categories: tool.categories,
        effect: tool.effect,
        isActive: tool.isActive,
        createdAt: tool.createdAt,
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
    return NextResponse.json({ error: "Failed to create tool" }, { status: 500 });
  }
}
