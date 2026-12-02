import { z } from "zod";

export const createAuthProviderSchema = z.object({
  name: z.string().min(1, "Name is required"),
  provider_type: z.enum(["oidc", "jwt_static"]).default("oidc"),
  issuer_url: z.string().url("Must be a valid URL"),
  jwks_url: z.string().url("Must be a valid URL").optional().or(z.literal("")),
  audience: z.string().optional(),
  authorized_algs: z.array(z.string()).default(["RS256"]),
  subject_claim: z.string().default("sub"),
  email_claim: z.string().default("email"),
  name_claim: z.string().default("name"),
  tenant_claim: z.string().optional(),
  tenant_claim_value: z.string().optional(),
  is_active: z.boolean().default(true),
});

export const updateAuthProviderSchema = createAuthProviderSchema.partial();

export type CreateAuthProviderInput = z.infer<typeof createAuthProviderSchema>;
export type UpdateAuthProviderInput = z.infer<typeof updateAuthProviderSchema>;
