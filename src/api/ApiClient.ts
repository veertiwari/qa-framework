#test
import type { APIRequestContext, APIResponse } from "@playwright/test";
import { retry } from "../utils/retry";

export interface ApiClientOptions {
  headers?: Record<string, string>;
}

export class ApiClient {
  private readonly headers: Record<string, string>;

  constructor(
    private readonly request: APIRequestContext,
    options: ApiClientOptions = {}
  ) {
    this.headers = options.headers ?? {};
  }

  get(path: string): Promise<APIResponse> {
    return this.request.get(path, { headers: this.headers });
  }

  post(path: string, data?: unknown): Promise<APIResponse> {
    return this.request.post(path, { headers: this.headers, data });
  }

  put(path: string, data?: unknown): Promise<APIResponse> {
    return this.request.put(path, { headers: this.headers, data });
  }

  delete(path: string): Promise<APIResponse> {
    return this.request.delete(path, { headers: this.headers });
  }

  /**
   * Retries a request when it returns a 5xx status.
   * Client errors (4xx) are returned immediately, since retrying them won't help.
   */
  retry(
    fn: () => Promise<APIResponse>,
    attempts = 3,
    delayMs = 500
  ): Promise<APIResponse> {
    return retry(
      async () => {
        const response = await fn();
        if (response.status() >= 500) {
          throw new Error(`Server error ${response.status()}`);
        }
        return response;
      },
      {
        attempts,
        delayMs,
        shouldRetry: () => true,
      }
    );
  }

  withHeaders(headers: Record<string, string>): ApiClient {
    return new ApiClient(this.request, {
      headers: { ...this.headers, ...headers },
    });
  }
}
