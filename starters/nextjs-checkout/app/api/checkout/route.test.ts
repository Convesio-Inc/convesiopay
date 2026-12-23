import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const SECRET = "sk_test_route_secret_must_not_leak";

const mocks = vi.hoisted(() => ({
  create: vi.fn(
    async (_body: {
      amount: number;
      currency: string;
    }): Promise<{ link: string }> => ({
      link: "https://pay.example/abc",
    }),
  ),
  options: [] as Array<{ secretKey: string; baseUrl?: string }>,
}));

vi.mock("@convesio/pay", () => ({
  ConvesioPay: class {
    paymentLinks = { create: mocks.create };

    constructor(options: { secretKey: string; baseUrl?: string }) {
      mocks.options.push(options);
    }
  },
  ConvesioPayError: class extends Error {},
}));

import { POST } from "./route";

function post(payload: unknown): Promise<Response> {
  return POST(
    new Request("http://localhost/api/checkout", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: typeof payload === "string" ? payload : JSON.stringify(payload),
    }),
  );
}

beforeEach(() => {
  mocks.create.mockReset();
  mocks.create.mockImplementation(async () => ({
    link: "https://pay.example/abc",
  }));
  mocks.options.length = 0;
  vi.stubEnv("CONVESIOPAY_SECRET_KEY", SECRET);
  vi.stubEnv("CONVESIOPAY_BASE_URL", "");
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("POST /api/checkout", () => {
  it("creates a payment link with the server-side secret key", async () => {
    const response = await post({ amount: "12.50" });

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({
      link: "https://pay.example/abc",
    });
    expect(mocks.options).toEqual([{ secretKey: SECRET }]);
    expect(mocks.create).toHaveBeenCalledWith({
      amount: 1250,
      currency: "USD",
    });
  });

  it("never sends the secret key back to the browser", async () => {
    const response = await post({ amount: "12.50" });

    expect(await response.text()).not.toContain(SECRET);
  });

  it("rejects an invalid amount without calling ConvesioPay", async () => {
    const response = await post({ amount: "abc" });

    expect(response.status).toBe(400);
    expect(mocks.create).not.toHaveBeenCalled();
  });

  it("rejects a malformed JSON body", async () => {
    const response = await post("{not json");

    expect(response.status).toBe(400);
    expect(mocks.create).not.toHaveBeenCalled();
  });

  it("fails closed when the secret key is not configured", async () => {
    vi.stubEnv("CONVESIOPAY_SECRET_KEY", "");

    const response = await post({ amount: "12.50" });

    expect(response.status).toBe(500);
    expect(mocks.create).not.toHaveBeenCalled();
    expect(await response.text()).not.toContain(SECRET);
  });

  it("hides provider failure details behind a generic 502", async () => {
    mocks.create.mockRejectedValueOnce(
      new Error(`provider exploded with ${SECRET}`),
    );

    const response = await post({ amount: "12.50" });
    const text = await response.text();

    expect(response.status).toBe(502);
    expect(text).not.toContain(SECRET);
    expect(text).not.toContain("provider exploded");
  });
});
