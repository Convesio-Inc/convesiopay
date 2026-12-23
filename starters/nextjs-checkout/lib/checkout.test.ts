import { describe, expect, it, vi } from "vitest";

import type { PaymentLinkCreator } from "./checkout";
import {
  CheckoutValidationError,
  createPaymentLink,
  parseAmountToCents,
} from "./checkout";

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

describe("createPaymentLink", () => {
  it("creates the link in minor units and returns its URL", async () => {
    const create = vi.fn(async () => ({ link: "https://pay.example/abc" }));
    const client: PaymentLinkCreator = { paymentLinks: { create } };

    await expect(createPaymentLink(client, "12.50")).resolves.toBe(
      "https://pay.example/abc",
    );
    expect(create).toHaveBeenCalledWith({ amount: 1250, currency: "USD" });
  });

  it("fails when ConvesioPay returns no link URL", async () => {
    const client: PaymentLinkCreator = {
      paymentLinks: { create: vi.fn(async () => ({ message: "nope" })) },
    };

    await expect(createPaymentLink(client, "1.00")).rejects.toThrow(
      "did not return a payment link",
    );
  });
});
