export interface ApiErrorPayload {
  code: string;
  message: string;
}

export type ApiResult<T> =
  | { data: T; error?: never }
  | { data?: never; error: ApiErrorPayload };

export function getApiBaseUrl(): string {
  return process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
}

export async function apiFetch<T>(
  path: string,
  init?: RequestInit,
): Promise<ApiResult<T>> {
  const url = `${getApiBaseUrl()}${path}`;
  const response = await fetch(url, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...init?.headers,
    },
  });

  const payload = (await response.json()) as ApiResult<T>;
  if (!response.ok && !payload.error) {
    return {
      error: {
        code: `HTTP_${response.status}`,
        message: response.statusText || "Request failed",
      },
    };
  }
  return payload;
}
