import { createServer } from "node:http";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  CheckoutValidationError,
  createCheckoutHandler,
  parseAmountToCents,
} from "./checkout.mjs";

const SECRET = "sk_test_server_secret_must_not_leak";

describe("parseAmountToCents", () => {
  it.each([
    ["1", 100],
    ["10.00", 1000],
    ["12.5", 1250],
    ["0.01", 1],
    [" 7.25 ", 725],
  ])("converts %j to %i minor units", (input, expected) => {
    expect(parseAmountToCents(input)).toBe(expected);
  });

  it.each([
    undefined,
    null,
    12.5,
    "",
    "abc",
    "-1",
    "1.234",
    "0",
    "0.00",
    "1,000.00",
    "1000000.01",
  ])("rejects %j", (input) => {
    expect(() => parseAmountToCents(input)).toThrow(CheckoutValidationError);
  });
});

describe("POST /api/checkout handler", () => {
  let server;
  let baseUrl;
  let create;
  let failWith;

  beforeEach(async () => {
    create = vi.fn(async () => ({ link: "https://pay.example/abc" }));
    failWith = undefined;
    const client = {
      paymentLinks: {
        create: async (body) => {
          if (failWith) throw failWith;
          return create(body);
        },
      },
    };
    server = createServer(createCheckoutHandler(() => client));
    await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
    baseUrl = `http://127.0.0.1:${server.address().port}`;
  });

  afterEach(async () => {
    await new Promise((resolve, reject) =>
      server.close((error) => (error ? reject(error) : resolve())),
    );
  });

  function post(payload) {
    return fetch(`${baseUrl}/api/checkout`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: typeof payload === "string" ? payload : JSON.stringify(payload),
    });
  }

  it("creates a payment link in minor units and returns its URL", async () => {
    const response = await post({ amount: "12.50" });

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({
      link: "https://pay.example/abc",
    });
    expect(create).toHaveBeenCalledWith({ amount: 1250, currency: "USD" });
  });

  it("rejects non-POST methods", async () => {
    const response = await fetch(`${baseUrl}/api/checkout`);

    expect(response.status).toBe(405);
  });

  it("rejects an invalid amount without calling ConvesioPay", async () => {
    const response = await post({ amount: "abc" });

    expect(response.status).toBe(400);
    expect(create).not.toHaveBeenCalled();
  });

  it("rejects a malformed JSON body", async () => {
    const response = await post("{not json");

    expect(response.status).toBe(400);
    expect(create).not.toHaveBeenCalled();
  });

  it("hides provider failure details behind a generic 502", async () => {
    failWith = new Error(`provider exploded with ${SECRET}`);

    const response = await post({ amount: "12.50" });
    const text = await response.text();

    expect(response.status).toBe(502);
    expect(text).not.toContain(SECRET);
    expect(text).not.toContain("provider exploded");
  });
});
