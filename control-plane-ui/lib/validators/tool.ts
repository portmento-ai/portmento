import { z } from "zod";

export const createToolSchema = z.object({
  name: z
    .string()
    .min(1, "Name is required")
    .regex(/^[a-z0-9_]+$/, "Name must contain only lowercase letters, numbers, and underscores"),
  displayName: z.string().min(1, "Display name is required"),
  description: z.string().min(1, "Description is required"),
  categories: z.string().default(""), // comma-separated
  effect: z.enum(["read", "write"]).default("read"),
  confirmationPolicy: z.string().default("high_risk"),
  isActive: z.boolean().default(true),
  inputSchema: z.string().min(1, "Input schema is required"), // JSON string
  outputSchema: z.string().optional(), // JSON string
});

export const updateToolSchema = createToolSchema.partial();

export type CreateToolInput = z.infer<typeof createToolSchema>;
export type UpdateToolInput = z.infer<typeof updateToolSchema>;
