// Auth stub - replace with actual auth implementation
// For now, returns hardcoded values for development

export async function getCurrentTenantId(): Promise<number> {
  // TODO: Replace with actual tenant resolution from session/auth
  return 1;
}

export async function getCurrentUserId(): Promise<number> {
  // TODO: Replace with actual user resolution from session/auth
  return 1;
}

export async function getCurrentUser() {
  // TODO: Replace with actual user fetch from session/auth
  return {
    id: 1,
    tenantId: 1,
    email: "admin@example.com",
    fullName: "Admin User",
    role: "admin" as const,
  };
}

export async function getCurrentTenantNanoId(): Promise<string> {
  // TODO: Replace with actual tenant nano_id resolution from session/auth
  return process.env.STUB_TENANT_NANO_ID ?? "stub-tenant-nano-id";
}

export async function getCurrentUserNanoId(): Promise<string> {
  // TODO: Replace with actual user nano_id resolution from session/auth
  return process.env.STUB_USER_NANO_ID ?? "stub-user-nano-id";
}

export async function requireAuth() {
  const user = await getCurrentUser();
  if (!user) {
    throw new Error("Unauthorized");
  }
  return user;
}
