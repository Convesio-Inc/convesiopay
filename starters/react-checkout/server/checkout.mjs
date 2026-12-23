/**
 * Checkout logic shared by the HTTP server and its tests.
 *
 * Amounts cross the HTTP boundary as decimal strings ("12.50") so no binary
 * floating point ever touches money. Conversion to minor units (cents) and
 * the ConvesioPay call live here, behind a client factory, so tests can
 * substitute a fake client instead of reaching the network.
 */

/** The amount in the request body cannot be used. Safe to show to the customer. */
export class CheckoutValidationError extends Error {
  constructor(message) {
    super(message);
    this.name = "CheckoutValidationError";
  }
}

/** $1,000,000.00 in cents. A starter sanity bound, not a business rule. */
const MAX_CENTS = 100_000_000;
/** Bodies larger than this cannot be a checkout request from this starter. */
const MAX_BODY_BYTES = 1024;
const AMOUNT_PATTERN = /^\d+(\.\d{1,2})?$/;

/**
 * Converts a decimal string such as "12.50" to minor units (1250).
 *
 * @throws CheckoutValidationError for anything that is not a positive amount
 *         with at most two decimal places within the starter bound.
 */
export function parseAmountToCents(value) {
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
export async function createPaymentLink(client, amount) {
  const result = await client.paymentLinks.create({
    amount: parseAmountToCents(amount),
    currency: "USD",
  });
  if (!result.link) {
    throw new Error("ConvesioPay did not return a payment link URL");
  }
  return result.link;
}

function isRecord(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function sendJson(response, status, body) {
  const payload = JSON.stringify(body);
  response.writeHead(status, {
    "content-type": "application/json",
    "content-length": Buffer.byteLength(payload),
  });
  response.end(payload);
}

async function readBody(request) {
  const chunks = [];
  let size = 0;
  for await (const chunk of request) {
    size += chunk.length;
    if (size > MAX_BODY_BYTES) return { tooLarge: true };
    chunks.push(chunk);
  }
  return { text: Buffer.concat(chunks).toString("utf8") };
}

/**
 * Builds the POST /api/checkout handler around a client factory.
 *
 * The factory runs per request so configuration (including the secret key)
 * is read on the server at call time and never reaches the browser. Provider
 * failures are logged by error name only and answered generically, so API
 * error bodies never leak back to the customer.
 */
export function createCheckoutHandler(createClient) {
  return async function checkoutHandler(request, response) {
    try {
      if (request.method !== "POST") {
        sendJson(response, 405, { error: "Method not allowed." });
        return;
      }
      const body = await readBody(request);
      if (body.tooLarge) {
        sendJson(response, 413, { error: "Request body too large." });
        return;
      }
      let parsed;
      try {
        parsed = JSON.parse(body.text);
      } catch {
        sendJson(response, 400, {
          error: "Enter an amount with at most two decimal places.",
        });
        return;
      }
      const amount = isRecord(parsed) ? parsed.amount : undefined;
      const link = await createPaymentLink(createClient(), amount);
      sendJson(response, 200, { link });
    } catch (error) {
      if (error instanceof CheckoutValidationError) {
        sendJson(response, 400, { error: error.message });
        return;
      }
      console.error(
        "Payment link creation failed",
        error instanceof Error ? error.name : "unknown error",
      );
      if (!response.headersSent) {
        sendJson(response, 502, {
          error: "Could not create a payment link. Please try again.",
        });
      }
    }
  };
}
