function required(name: string): string {
  const val = process.env[name];
  if (!val) throw new Error(`Missing required env var: ${name}`);
  return val;
}

export const config = {
  port: Number(required("PORT")),
  host: process.env.HOST ?? "0.0.0.0",
  endpoint: "/agui",
  corsOrigin: process.env.CORS_ORIGIN ?? "*",
  agentCoreRuntimeUrl: required("AGENT_CORE_RUNTIME_URL"),
};
