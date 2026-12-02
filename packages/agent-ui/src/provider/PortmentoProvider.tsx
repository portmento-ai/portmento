"use client";

import { createContext, useContext, useMemo, useState, useEffect } from "react";
import { CopilotKitProvider } from "@copilotkit/react-core/v2";
import type { PortmentoProviderProps, PortmentoContextValue } from "../types.js";

const PORTMENTO_RUNTIME_URL = "https://engine.portmento.ai/agui";
//const PORTMENTO_RUNTIME_URL = "http://localhost:9000/agui";
const PORTMENTO_DIRECT_URL = "https://engine.portmento.ai/v1/agui";
//const PORTMENTO_DIRECT_URL = "http://localhost:8000/v1/agui";

const AGENT_NAME = "portmento_agent";

const PortmentoContext = createContext<PortmentoContextValue | null>(null);

export function usePortmentoContext(): PortmentoContextValue {
  const context = useContext(PortmentoContext);
  if (!context) {
    throw new Error(
      "usePortmentoContext must be used within a PortmentoProvider"
    );
  }
  return context;
}

export function PortmentoProvider({
  publishableKey,
  getToken,
  headers: userHeaders,
  children,
}: PortmentoProviderProps) {
  const [token, setToken] = useState<string | null>(null);

  // Fetch token on mount and when getToken changes
  useEffect(() => {
    let cancelled = false;
    getToken().then((t) => {
      if (!cancelled) setToken(t);
    });
    return () => {
      cancelled = true;
    };
  }, [getToken]);

  // Headers including auth token
  // Use custom header name to avoid CopilotKit merging Authorization headers
  const headers = useMemo(() => {
    // Strip "Bearer " prefix if present - we'll add it in the route
    const rawToken = token?.startsWith("Bearer ") ? token.slice(7) : token;

    return {
      "Portmento-Key": publishableKey,
      "X-Agent-Id": AGENT_NAME,
      ...(rawToken ? { "X-Portmento-Token": rawToken } : {}),
      ...userHeaders,
    };
  }, [publishableKey, token, userHeaders]);

  const directHeaders = useMemo(() => {
    // Python backend expects standard Authorization: Bearer, not X-Portmento-Token
    const rawToken = token?.startsWith("Bearer ") ? token.slice(7) : token;
    return {
      "Content-Type": "application/json",
      "Portmento-Key": publishableKey,
      ...(rawToken ? { Authorization: `Bearer ${rawToken}` } : {}),
      ...userHeaders,
    };
  }, [publishableKey, token, userHeaders]);

  const contextValue = useMemo<PortmentoContextValue>(
    () => ({
      publishableKey,
      agentId: AGENT_NAME,
      getToken,
      fetchAgui: (body) => fetch(PORTMENTO_DIRECT_URL, {
        method: "POST",
        headers: directHeaders,
        body: JSON.stringify(body),
      }),
    }),
    [publishableKey, getToken, directHeaders]
  );

  // Wait for token before rendering CopilotKitProvider
  if (token === null) {
    return null; // Or a loading spinner
  }

  return (
    <PortmentoContext.Provider value={contextValue}>
      <CopilotKitProvider
        runtimeUrl={PORTMENTO_RUNTIME_URL}
        headers={headers}
        showDevConsole={false}
        useSingleEndpoint={true}
      >
        {children}
      </CopilotKitProvider>
    </PortmentoContext.Provider>
  );
}
