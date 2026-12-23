import { ConvesioPay, ConvesioPayError } from "@convesio/pay";
import { NextResponse } from "next/server";

import {
  CheckoutValidationError,
  createPaymentLink,
} from "../../../lib/checkout";

/**
 * POST /api/checkout
 *
 * Creates a ConvesioPay payment link on the server and returns its URL. The
 * secret key is read from the server environment on each request and only
 * ever reaches the SDK here. The browser receives nothing but the link URL.
 * Provider failures are reported generically so API error bodies (which can
 * echo request data) never leak back to the customer.
 */
export async function POST(request: Request): Promise<NextResponse> {
  const secretKey = process.env.CONVESIOPAY_SECRET_KEY;
  if (!secretKey) {
    console.error("CONVESIOPAY_SECRET_KEY is not configured");
    return NextResponse.json(
      { error: "Checkout is not configured." },
      { status: 500 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Enter an amount with at most two decimal places." },
      { status: 400 },
    );
  }
  const amount = isRecord(body) ? body["amount"] : undefined;

  try {
    const baseUrl = process.env.CONVESIOPAY_BASE_URL;
    const client = new ConvesioPay(
      baseUrl ? { secretKey, baseUrl } : { secretKey },
    );
    const link = await createPaymentLink(client, amount);
    return NextResponse.json({ link });
  } catch (error) {
    if (error instanceof CheckoutValidationError) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    console.error(
      "Payment link creation failed",
      error instanceof ConvesioPayError ? error.name : "unknown error",
    );
    return NextResponse.json(
      { error: "Could not create a payment link. Please try again." },
      { status: 502 },
    );
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
