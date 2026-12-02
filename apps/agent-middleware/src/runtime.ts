import { CopilotRuntime, ExperimentalEmptyAdapter } from "@copilotkit/runtime";
import { AgnoAgent } from "@ag-ui/agno";
import { config } from "./config.js";
import { HEADERS } from "./types.js";

export const serviceAdapter = new ExperimentalEmptyAdapter();

export function buildRuntime(headers: Record<string, string | undefined>) {
  const publishableKey = headers[HEADERS.portmentoKey] ?? "";

  const bearer =
    headers[HEADERS.authorization]?.replace(/^Bearer\s+/i, "") ??
    headers[HEADERS.portmentoToken];

  return new CopilotRuntime({
    agents: {
      portmento_agent: new AgnoAgent({
        url: config.agentCoreRuntimeUrl,
        headers: {
          "Portmento-Key": publishableKey,
          ...(bearer ? { Authorization: `Bearer ${bearer}` } : {}),
        },
      }),
    } as any,
  });
}
