import { z } from "zod";

export const createUserSchema = z.object({
  email: z.string().email("Invalid email address"),
  fullName: z.string().optional(),
  role: z.enum(["owner", "admin", "member"]).default("member"),
  isActive: z.boolean().default(true),
});

export const updateUserSchema = createUserSchema.partial();

export type CreateUserInput = z.infer<typeof createUserSchema>;
export type UpdateUserInput = z.infer<typeof updateUserSchema>;
