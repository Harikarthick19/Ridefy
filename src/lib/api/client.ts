import { env, isMockAdapter } from "@/lib/env";

export class ApiError extends Error {
  public readonly status: number;
  public readonly code: string;
  public readonly details?: unknown;

  constructor(message: string, status = 500, code = "API_ERROR", details?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export interface ApiRequestOptions extends Omit<RequestInit, "body"> {
  tenantSlug?: string | null;
  body?: unknown;
}

/**
 * Typed HTTP client for FastAPI backend endpoints.
 * Enforces explicit separation from mock mode and injects tenant scope headers.
 */
export async function apiRequest<T>(path: string, options: ApiRequestOptions = {}): Promise<T> {
  if (isMockAdapter()) {
    throw new ApiError(
      `Attempted live API call (${path}) while NEXT_PUBLIC_DATA_ADAPTER is set to "mock".`,
      503,
      "MOCK_ADAPTER_ACTIVE"
    );
  }

  if (!env.apiBaseUrl) {
    throw new ApiError("NEXT_PUBLIC_API_BASE_URL is not configured.", 500, "MISSING_API_BASE_URL");
  }

  const { tenantSlug, body, headers, ...rest } = options;
  const mergedHeaders = new Headers(headers);
  mergedHeaders.set("Accept", "application/json");

  if (body !== undefined) {
    mergedHeaders.set("Content-Type", "application/json");
  }

  if (tenantSlug) {
    mergedHeaders.set("X-Tenant-Slug", tenantSlug);
  }

  const response = await fetch(`${env.apiBaseUrl.replace(/\/$/, "")}${path}`, {
    ...rest,
    headers: mergedHeaders,
    credentials: "include",
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (!response.ok) {
    let payload: { message?: string; code?: string; detail?: unknown } = {};
    try {
      payload = (await response.json()) as { message?: string; code?: string; detail?: unknown };
    } catch {
      // Response body was not JSON
    }
    throw new ApiError(
      payload.message ?? `Request failed with status ${response.status}`,
      response.status,
      payload.code ?? "HTTP_ERROR",
      payload.detail
    );
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}
