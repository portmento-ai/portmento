import { z } from "zod";

export const createSkillSchema = z.object({
  name: z
    .string()
    .min(1, "Name is required")
    .regex(/^[a-z0-9_-]+$/, "Name must contain only lowercase letters, numbers, underscores, and hyphens"),
  description: z.string().optional(),
  content: z.string().min(1, "Content is required"),
  contentType: z.enum(["text/markdown", "text/plain"]).default("text/markdown"),
  enforceAllowedTools: z.boolean().default(false),
  isActive: z.boolean().default(true),
});

export const updateSkillSchema = createSkillSchema.partial();

export type CreateSkillInput = z.infer<typeof createSkillSchema>;
export type UpdateSkillInput = z.infer<typeof updateSkillSchema>;
