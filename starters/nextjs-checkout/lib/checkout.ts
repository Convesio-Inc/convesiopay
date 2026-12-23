/**
 * Checkout logic shared by the API route and its tests.
 *
 * Amounts cross the API boundary as decimal strings ("12.50") so no binary
 * floating point ever touches money. Conversion to minor units (cents) and
 * the ConvesioPay call live here, behind a small structural interface, so
 * tests can substitute a fake client instead of reaching the network.
 */

/** The one SDK capability the starter needs. */
export interface PaymentLinkCreator {
  paymentLinks: {
    create(body: {
      amount: number;
      currency: string;
    }): Promise<{ link?: string; message?: string }>;
  };
}

/** The amount in the request body cannot be used. Safe to show to the customer. */
export class CheckoutValidationError extends Error {
  override readonly name = "CheckoutValidationError";
}

/** $1,000,000.00 in cents. A starter sanity bound, not a business rule. */
const MAX_CENTS = 100_000_000;
const AMOUNT_PATTERN = /^\d+(\.\d{1,2})?$/;

/**
 * Converts a decimal string such as "12.50" to minor units (1250).
 *
 * @throws CheckoutValidationError for anything that is not a positive amount
 *         with at most two decimal places within the starter bound.
 */
export function parseAmountToCents(value: unknown): number {
  if (typeof value !== "string" || !AMOUNT_PATTERN.test(value.trim())) {
    throw new CheckoutValidationError(
      "Enter an amount with at most two decimal places.",
    );
  }
  const [dollars, fraction = ""] = value.trim().split(".");
  const cents = Number(dollars) * 100 + Number(fraction.padEnd(2, "0"));
  if (!Number.isSafeInteger(cents) || cents < 1 || cents > MAX_CENTS) {
    throw new CheckoutValidationError(
      "Enter an amount between $0.01 and $1,000,000.00.",
    );
  }
  return cents;
}

/**
 * Creates a payment link for the given amount and returns its URL.
 *
 * @throws CheckoutValidationError if the amount is invalid.
 * @throws Error if ConvesioPay answers without a link URL.
 */
export async function createPaymentLink(
  client: PaymentLinkCreator,
  amount: unknown,
): Promise<string> {
  const result = await client.paymentLinks.create({
    amount: parseAmountToCents(amount),
    currency: "USD",
  });
  if (!result.link) {
    throw new Error("ConvesioPay did not return a payment link URL");
  }
  return result.link;
}
