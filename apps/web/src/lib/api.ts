export interface ApiErrorPayload {
  code: string;
  message: string;
}

export type ApiResult<T> =
  | { data: T; error?: never }
  | { data?: never; error: ApiErrorPayload };

export interface ApiRequestOptions extends RequestInit {
  accessToken?: string | null;
  workspaceId?: string | null;
}

export function getApiBaseUrl(): string {
  return process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
}

export async function apiFetch<T>(
  path: string,
  options: ApiRequestOptions = {},
): Promise<ApiResult<T>> {
  const { accessToken, workspaceId, headers, ...init } = options;
  const requestHeaders = new Headers(headers);

  if (!requestHeaders.has("Content-Type") && init.body) {
    requestHeaders.set("Content-Type", "application/json");
  }
  if (accessToken) {
    requestHeaders.set("Authorization", `Bearer ${accessToken}`);
  }
  if (workspaceId) {
    requestHeaders.set("X-Workspace-Id", workspaceId);
  }

  try {
    const response = await fetch(`${getApiBaseUrl()}${path}`, {
      ...init,
      headers: requestHeaders,
    });

    const contentType = response.headers.get("content-type") || "";
    if (!contentType.includes("application/json")) {
      return {
        error: {
          code: `HTTP_${response.status}`,
          message: response.statusText || "Unexpected server response",
        },
      };
    }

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
  } catch (err) {
    return {
      error: {
        code: "NETWORK_ERROR",
        message: err instanceof Error ? err.message : "Backend API unreachable",
      },
    };
  }
}
