# React Checkout Starter

A minimal Vite + React app that takes payment through ConvesioPay using the
`@convesio/pay` SDK. React cannot hold a secret key, so this starter has two
parts: the browser app, and a small Node server that is the only process
allowed to talk to ConvesioPay.

```text
Browser form -> POST /api/checkout -> Node server (+ SDK) -> payment link URL
             <- { link }           <- redirect customer to hosted payment
```

In development, Vite proxies `/api` to the Node server (see `vite.config.ts`),
so the browser only ever talks to its own origin.

## Before you install

This starter installs `@convesio/pay` from npm (see `package.json`). No
local SDK build is needed. If you are working in the docs repo, the SDK
source lives in `sdk/checkout-js` alongside this starter.

## Run it

Requires Node.js 22.18 or later.

```sh
cp .env.example .env   # then set a real test-mode key in .env
npm install
npm run dev
```

`npm run dev` starts both processes: the Node server on
http://127.0.0.1:8787 and Vite on http://localhost:5173. Open the Vite URL,
enter an amount, and choose Pay. Set `CONVESIOPAY_BASE_URL` in `.env` to the
test-mode base URL while developing (see `.env.example`); without it the
server calls the live API, so pair a live URL only with a live key.

The server loads `.env` itself and exits immediately with a clear message if
`CONVESIOPAY_SECRET_KEY` is missing.

## Verify

```sh
npm test          # form, amount parsing, and HTTP handler tests
npm run typecheck
npm run lint
npm run build     # production browser bundle in dist/
```

## How it works

- `src/App.tsx`: the form. It posts `{ amount }` to `/api/checkout` and
  redirects to the returned `link`. It has no access to any API key, and the
  production bundle contains neither the key nor SDK payment code.
- `server/index.mjs`: startup wiring. Loads `.env`, fails fast without a
  secret key, and constructs the SDK client per request from the server
  environment.
- `server/checkout.mjs`: the request handler and amount parsing (decimal
  string to minor units, so no floating point touches money). Provider
  failures are logged by error name and answered with a generic message.

## Production notes

`npm run build` produces a static bundle only. Serve `dist/` from any static
host, and front `server/index.mjs` with the same origin under `/api` (the
Vite proxy exists only for development). Set the secret key in your process
environment or secret store on that server.

Before taking real payments, also apply the production rules in
`starters/README.md`: price from your server-side catalog rather than
trusting the browser amount, record the payment link ID with the order, and
confirm payment from a verified webhook.
