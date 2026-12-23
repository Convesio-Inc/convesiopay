/**
 * Node checkout server for the React starter.
 *
 * This is the only process that holds the ConvesioPay secret key. It reads
 * configuration from the environment (a local .env file is loaded when one
 * exists) and fails fast at startup when the key is missing, rather than
 * accepting requests it cannot fulfil. The Vite dev proxy forwards /api
 * here; in production, front this server with the same path on your host.
 */
import { existsSync } from "node:fs";
import { createServer } from "node:http";

import { ConvesioPay } from "@convesio/pay";

import { createCheckoutHandler } from "./checkout.mjs";

if (existsSync(".env")) {
  process.loadEnvFile(".env");
}

const secretKey = process.env.CONVESIOPAY_SECRET_KEY;
if (!secretKey) {
  console.error(
    "CONVESIOPAY_SECRET_KEY is not set. Copy .env.example to .env and set a test-mode key.",
  );
  process.exit(1);
}

const port = Number(process.env.PORT ?? 8787);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  console.error("PORT must be a whole number between 1 and 65535.");
  process.exit(1);
}

const handler = createCheckoutHandler(() => {
  const baseUrl = process.env.CONVESIOPAY_BASE_URL;
  return new ConvesioPay(baseUrl ? { secretKey, baseUrl } : { secretKey });
});

createServer((request, response) => {
  void handler(request, response);
}).listen(port, "127.0.0.1", () => {
  console.log(`Checkout API listening on http://127.0.0.1:${port}`);
});
