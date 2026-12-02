const API_BASE = process.env.API_URL ?? "http://localhost:8080";

interface RestResponse<T> {
  success: boolean;
  payload?: T;
  error?: { code: string; message: string };
}

async function request<T>(
  path: string,
  tenantNanoId: string,
  init?: RequestInit,
): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      "Tenant-Id": tenantNanoId,
      ...(init?.headers ?? {}),
    },
    cache: "no-store",
    });
  } catch (err) {
    throw new Error("Service unavailable");
  }

  let body: RestResponse<T> | undefined;
  try {
    body = await res.json();
  } catch {
    throw new Error(`${res.status} ${res.statusText} — ${path}`);
  }

  if (!res.ok) {
    // Prefer the structured error message from the Spring Boot error handler,
    // then the raw HTTP status line as a last resort.
    const message = body?.error?.message ?? `${res.status} ${res.statusText}`;
    throw new Error(message);
  }

  if (!body?.success) {
    throw new Error(body?.error?.message ?? "Request failed");
  }

  return body.payload as T;
}

export const apiClient = {
  get<T>(path: string, tenantNanoId: string): Promise<T> {
    return request<T>(path, tenantNanoId);
  },

  post<T>(path: string, tenantNanoId: string, body: unknown): Promise<T> {
    return request<T>(path, tenantNanoId, {
      method: "POST",
      body: JSON.stringify(body),
    });
  },

  put<T>(path: string, tenantNanoId: string, body: unknown): Promise<T> {
    return request<T>(path, tenantNanoId, {
      method: "PUT",
      body: JSON.stringify(body),
    });
  },

  delete<T>(path: string, tenantNanoId: string): Promise<T> {
    return request<T>(path, tenantNanoId, { method: "DELETE" });
  },
};
