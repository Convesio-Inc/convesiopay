# Next.js Checkout Starter

A minimal Next.js app that takes payment through ConvesioPay using the
`@convesio/pay` SDK. The browser sends only an amount to a server route
handler. The route handler creates a payment link with the SDK and returns
the link URL, and the browser redirects the customer to hosted payment.

The secret key exists only on the server. It is read from the environment in
the route handler, never imported by client code, and never sent back in a
response.

## Before you install

This starter installs `@convesio/pay` from npm (see `package.json`). No
local SDK build is needed. If you are working in the docs repo, the SDK
source lives in `sdk/checkout-js` alongside this starter.

## Run it

Requires Node.js 22.18 or later.

```sh
cp .env.example .env.local   # then set a real test-mode key in .env.local
npm install
npm run dev
```

Open http://localhost:3000, enter an amount, and choose Pay. In test mode the
route handler uses `CONVESIOPAY_BASE_URL` when it is set (see `.env.example`
for the test-mode URL). Without any base URL override it calls the live API,
so use a test key with the test base URL while developing.

## Verify

```sh
npm test          # amount parsing, route handler, and form tests
npm run typecheck
npm run lint
npm run build
```

## How it works

- `app/page.tsx`: the form. It posts `{ amount }` to `/api/checkout` and
  redirects to the returned `link`. It has no access to any API key.
- `app/api/checkout/route.ts`: the only place the SDK is constructed. It
  reads `CONVESIOPAY_SECRET_KEY` from the server environment, creates the
  payment link, and answers with the link URL or a generic error.
- `lib/checkout.ts`: amount parsing (decimal string to minor units, so no
  floating point touches money) and link creation behind a small interface
  that tests can fake.

## Before using this in production

This starter is a wiring example, not a store. In particular:

- Never trust an amount sent by the browser. Price items from your own
  server-side catalog or order record, and create the link for that amount.
- Record the payment link ID with your order, and confirm payment from a
  ConvesioPay webhook handled by your server (with signature verification)
  rather than from the customer's redirect back.
- Keep the secret key in your host's secret store, rotate it if it is ever
  exposed, and restrict it per environment.
