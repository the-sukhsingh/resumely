import { DEFAULT_CONVEX_SITE_URL } from "./constants.js";

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string
  ) {
    super(message);
    this.name = "ApiError";
  }
}

function httpErrorMessage(status: number, serverMessage?: string): string {
  switch (status) {
    case 401:
      return (
        serverMessage ||
        "Authentication failed: RESUMELY_API_KEY is invalid or revoked. Generate a new key in Resumely under Profile -> MCP & API Keys."
      );
    case 403:
      return (
        serverMessage ||
        "Permission denied: your API key does not have access to that resource."
      );
    case 404:
      return (
        serverMessage ||
        "Resource not found. Use resumely_list_jobs or resumely_list_resumes to verify valid IDs."
      );
    case 429:
      return "Rate limit exceeded. Wait a moment before making more requests.";
    default:
      return serverMessage || `Resumely API returned HTTP ${status}.`;
  }
}

export class ResumelyApiClient {
  private readonly baseUrl: string;
  private readonly apiKey: string;

  constructor(apiKey: string, siteUrl?: string) {
    this.apiKey = apiKey;
    this.baseUrl = (siteUrl || DEFAULT_CONVEX_SITE_URL).replace(/\/$/, "");
  }

  async get<T>(path: string, signal?: AbortSignal): Promise<T> {
    return this.request<T>("GET", path, undefined, signal);
  }

  async post<T>(
    path: string,
    body: Record<string, unknown>,
    signal?: AbortSignal
  ): Promise<T> {
    return this.request<T>("POST", path, body, signal);
  }

  private async request<T>(
    method: "GET" | "POST",
    path: string,
    body?: Record<string, unknown>,
    signal?: AbortSignal
  ): Promise<T> {
    const url = `${this.baseUrl}${path.startsWith("/") ? path : `/${path}`}`;
    const timeoutSignal = AbortSignal.timeout(30_000);
    const combinedSignal = signal
      ? AbortSignal.any([signal, timeoutSignal])
      : timeoutSignal;

    let response: Response;
    try {
      response = await fetch(url, {
        method,
        headers: {
          Authorization: `Bearer ${this.apiKey}`,
          Accept: "application/json",
          ...(body ? { "Content-Type": "application/json" } : {}),
        },
        ...(body ? { body: JSON.stringify(body) } : {}),
        signal: combinedSignal,
      });
    } catch (err) {
      if (err instanceof DOMException && err.name === "TimeoutError") {
        throw new Error(
          "Resumely API did not respond within 30 seconds. Try again or narrow the query."
        );
      }
      throw err;
    }

    const rawText = await response.text();
    let parsed: Record<string, unknown> | null = null;
    try {
      parsed = JSON.parse(rawText) as Record<string, unknown>;
    } catch {
      if (!response.ok) {
        throw new ApiError(response.status, httpErrorMessage(response.status));
      }
      throw new Error(`Resumely API returned non-JSON response: ${rawText.slice(0, 200)}`);
    }

    if (!response.ok) {
      const serverMsg =
        typeof parsed?.error === "string" ? parsed.error : undefined;
      throw new ApiError(response.status, httpErrorMessage(response.status, serverMsg));
    }

    return parsed as T;
  }
}
