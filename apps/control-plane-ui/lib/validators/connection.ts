import { z } from "zod";

export const createConnectionSchema = z.object({
  name: z.string().min(1, "Name is required"),
  connectionType: z.enum(["http", "mcp", "sql"]),
  isActive: z.boolean().default(true),
  // HTTP specific
  baseUrl: z.string().url("Must be a valid URL").optional().or(z.literal("")),
  authMode: z.enum(["none", "passthrough_bearer"]).optional(),
  authHeaderName: z.string().optional(),
  authPrefix: z.string().optional(),
  defaultTimeoutMs: z.number().min(100).max(60000).default(5000),
  defaultHeaders: z.string().optional(), // JSON string
  // MCP/SQL specific
  config: z.string().optional(), // JSON string
});

export const updateConnectionSchema = createConnectionSchema.partial();

export type CreateConnectionInput = z.infer<typeof createConnectionSchema>;
export type UpdateConnectionInput = z.infer<typeof updateConnectionSchema>;
