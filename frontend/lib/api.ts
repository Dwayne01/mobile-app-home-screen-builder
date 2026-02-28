const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? "";

export type ApiError = { error: string };

function getDefaultAuthToken(): string {
  if (typeof window === "undefined") return "";
  return (window as unknown as { __AUTH_TOKEN?: string }).__AUTH_TOKEN ?? process.env.NEXT_PUBLIC_AUTH_TOKEN ?? "dev-token-change-in-production";
}

export async function apiFetch<T>(
  path: string,
  options: RequestInit = {},
  token?: string | null
): Promise<T> {
  const authToken = token ?? getDefaultAuthToken();
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${authToken}`,
      "Content-Type": "application/json",
      ...options.headers,
    },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error((data as ApiError).error ?? res.statusText ?? "Request failed");
  }
  return data as T;
}

export function setAuthTokenForApi(token: string) {
  if (typeof window !== "undefined") {
    (window as unknown as { __AUTH_TOKEN?: string }).__AUTH_TOKEN = token;
  }
}
