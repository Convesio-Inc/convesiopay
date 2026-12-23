"use client";

import { useState } from "react";
import type { FormEvent } from "react";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Reads the link URL or a safe error message out of the route response. */
function readCheckoutResult(
  body: unknown,
  ok: boolean,
): { link: string } | { error: string } {
  if (
    isRecord(body) &&
    typeof body["link"] === "string" &&
    body["link"] !== ""
  ) {
    return { link: body["link"] };
  }
  const message =
    isRecord(body) && typeof body["error"] === "string" && body["error"] !== ""
      ? body["error"]
      : "Could not create a payment link. Please try again.";
  return {
    error: ok ? "Could not create a payment link. Please try again." : message,
  };
}

export default function Home() {
  const [amount, setAmount] = useState("10.00");
  const [error, setError] = useState<string | undefined>(undefined);
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setSubmitting(true);
    setError(undefined);
    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ amount }),
      });
      const result = readCheckoutResult(await response.json(), response.ok);
      if ("link" in result) {
        window.location.assign(result.link);
        return;
      }
      setError(result.error);
    } catch {
      setError("Could not create a payment link. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="page">
      <section className="card">
        <h1>ConvesioPay Checkout Starter</h1>
        <p>
          Enter an amount. The server creates a payment link and sends you to
          it.
        </p>
        <form onSubmit={onSubmit}>
          <label htmlFor="amount">Amount (USD)</label>
          <input
            id="amount"
            name="amount"
            inputMode="decimal"
            autoComplete="off"
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            required
          />
          <button type="submit" disabled={submitting}>
            {submitting ? "Creating payment link…" : "Pay"}
          </button>
        </form>
        {error !== undefined ? (
          <p role="alert" className="error">
            {error}
          </p>
        ) : null}
      </section>
    </main>
  );
}
