import { z } from "zod";

export const createPublishableKeySchema = z.object({
  name: z.string().optional(),
  environment: z.enum(["dev", "staging", "prod"]).default("prod"),
  expires_at: z.date().optional(),
  agent_id: z.number().optional(),
});

export const updatePublishableKeySchema = z.object({
  name: z.string().optional(),
  environment: z.enum(["dev", "staging", "prod"]).optional(),
  expires_at: z.date().optional(),
  is_active: z.boolean().optional(),
  agent_id: z.number().nullable().optional(),
});

export type CreatePublishableKeyInput = z.infer<typeof createPublishableKeySchema>;
export type UpdatePublishableKeyInput = z.infer<typeof updatePublishableKeySchema>;
