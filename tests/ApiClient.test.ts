import { describe, it, expect, vi } from "vitest";
import type { APIRequestContext, APIResponse } from "@playwright/test";
import { ApiClient } from "../src/api/ApiClient";
import { retry } from "../src/utils/retry";

function fakeResponse(status: number): APIResponse {
  return { status: () => status } as unknown as APIResponse;
}

describe("retry", () => {
  it("returns the value when the first attempt succeeds", async () => {
    const fn = vi.fn().mockResolvedValue("ok");
    await expect(retry(fn, { delayMs: 0 })).resolves.toBe("ok");
    expect(fn).toHaveBeenCalledTimes(1);
  });

  it("retries until success", async () => {
    const fn = vi
      .fn()
      .mockRejectedValueOnce(new Error("boom"))
      .mockResolvedValue("ok");
    await expect(retry(fn, { attempts: 3, delayMs: 0 })).resolves.toBe("ok");
    expect(fn).toHaveBeenCalledTimes(2);
  });

  it("throws the last error after all attempts fail", async () => {
    const fn = vi.fn().mockRejectedValue(new Error("still failing"));
    await expect(retry(fn, { attempts: 2, delayMs: 0 })).rejects.toThrow(
      "still failing"
    );
    expect(fn).toHaveBeenCalledTimes(2);
  });

  it("rejects attempts below 1", async () => {
    await expect(retry(async () => 1, { attempts: 0 })).rejects.toThrow(
      RangeError
    );
  });
});

describe("ApiClient", () => {
  it("passes configured headers to requests", async () => {
    const get = vi.fn().mockResolvedValue(fakeResponse(200));
    const request = { get } as unknown as APIRequestContext;
    const client = new ApiClient(request, { headers: { "x-token": "abc" } });

    await client.get("/users/1");

    expect(get).toHaveBeenCalledWith("/users/1", {
      headers: { "x-token": "abc" },
    });
  });

  it("retries a 5xx response and returns the eventual success", async () => {
    const get = vi
      .fn()
      .mockResolvedValueOnce(fakeResponse(503))
      .mockResolvedValueOnce(fakeResponse(200));
    const request = { get } as unknown as APIRequestContext;
    const client = new ApiClient(request);

    const res = await client.retry(() => client.get("/users/1"), 3, 0);

    expect(res.status()).toBe(200);
    expect(get).toHaveBeenCalledTimes(2);
  });

  it("does not retry a 4xx response", async () => {
    const get = vi.fn().mockResolvedValue(fakeResponse(404));
    const request = { get } as unknown as APIRequestContext;
    const client = new ApiClient(request);

    const res = await client.retry(() => client.get("/missing"), 3, 0);

    expect(res.status()).toBe(404);
    expect(get).toHaveBeenCalledTimes(1);
  });
});
