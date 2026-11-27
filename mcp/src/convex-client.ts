/**
 * Convex HTTP client — calls Convex query/mutation/action
 * endpoints over the standard Convex HTTP API.
 */

export class ConvexClient {
  private baseUrl: string;

  constructor(convexUrl: string) {
    // e.g. https://healthy-herring-617.convex.cloud
    this.baseUrl = convexUrl.replace(/\/$/, "");
  }

  /** Call a Convex query */
  async query<T = unknown>(fnPath: string, args: Record<string, unknown> = {}): Promise<T> {
    return this.call("query", fnPath, args);
  }

  /** Call a Convex mutation */
  async mutation<T = unknown>(fnPath: string, args: Record<string, unknown> = {}): Promise<T> {
    return this.call("mutation", fnPath, args);
  }

  /** Call a Convex action */
  async action<T = unknown>(fnPath: string, args: Record<string, unknown> = {}): Promise<T> {
    return this.call("action", fnPath, args);
  }

  private async call<T>(type: "query" | "mutation" | "action", fnPath: string, args: Record<string, unknown>): Promise<T> {
    const url = `${this.baseUrl}/api/${type}`;

    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ path: fnPath, args }),
    });

    const text = await response.text();
    let data: { status: string; value?: T; errorMessage?: string; errorData?: unknown };

    try {
      data = JSON.parse(text);
    } catch {
      throw new Error(`Convex API returned non-JSON: ${text.slice(0, 200)}`);
    }

    if (data.status === "error") {
      throw new Error(data.errorMessage ?? "Unknown Convex error");
    }

    if (data.status === "success") {
      return data.value as T;
    }

    throw new Error(`Unexpected Convex response status: ${data.status}`);
  }

  /** Resolve a user email → userId */
  async resolveUser(email: string): Promise<string | null> {
    const user = await this.query<{ _id: string } | null>("users:getUserByEmail", { email });
    return user?._id ?? null;
  }
}
