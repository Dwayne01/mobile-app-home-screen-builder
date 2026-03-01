const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? "";

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number
  ) {
    super(message);
    this.name = "ApiError";
  }
}

function getStoredToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("auth_token");
}

type RequestOptions = Omit<RequestInit, "body"> & {
  body?: unknown;
  /** Skip the Authorization header (for public / auth endpoints) */
  noAuth?: boolean;
  /** Override the auth token */
  token?: string | null;
};

/**
 * Central HTTP request handler.
 * - Automatically serialises JSON bodies
 * - Attaches the stored JWT unless `noAuth` is set
 * - Throws `ApiError` for non-2xx responses
 */
export async function apiRequest<T = unknown>(
  path: string,
  options: RequestOptions = {}
): Promise<T> {
  const { body, noAuth, token, ...init } = options;

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(init.headers as Record<string, string>),
  };

  if (!noAuth) {
    const authToken = token ?? getStoredToken();
    if (authToken) {
      headers.Authorization = `Bearer ${authToken}`;
    }
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    const message =
      (data as Record<string, string>).message ??
      (data as Record<string, string>).error ??
      res.statusText ??
      "Request failed";
    throw new ApiError(message, res.status);
  }

  return data as T;
}

/* ── Convenience methods ───────────────────────────────── */

export const api = {
  get: <T = unknown>(path: string, opts?: RequestOptions) =>
    apiRequest<T>(path, { ...opts, method: "GET" }),

  post: <T = unknown>(path: string, body?: unknown, opts?: RequestOptions) =>
    apiRequest<T>(path, { ...opts, method: "POST", body }),

  put: <T = unknown>(path: string, body?: unknown, opts?: RequestOptions) =>
    apiRequest<T>(path, { ...opts, method: "PUT", body }),

  patch: <T = unknown>(path: string, body?: unknown, opts?: RequestOptions) =>
    apiRequest<T>(path, { ...opts, method: "PATCH", body }),

  delete: <T = unknown>(path: string, opts?: RequestOptions) =>
    apiRequest<T>(path, { ...opts, method: "DELETE" }),
} as const;
