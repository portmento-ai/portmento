import { z } from "zod";

export const createBindingSchema = z.object({
  toolDefinitionId: z.number().min(1, "Tool is required"),
  integrationConnectionId: z.number().min(1, "Connection is required"),
  isActive: z.boolean().default(true),
  // HTTP specific
  httpMethod: z.enum(["GET", "POST", "PUT", "PATCH", "DELETE"]).optional(),
  pathTemplate: z.string().optional(),
  timeoutMs: z.number().optional(),
  // MCP specific
  mcpToolName: z.string().optional(),
  // SQL specific
  sqlQuery: z.string().optional(),
});

export const updateBindingSchema = createBindingSchema.partial();

export type CreateBindingInput = z.infer<typeof createBindingSchema>;
export type UpdateBindingInput = z.infer<typeof updateBindingSchema>;
