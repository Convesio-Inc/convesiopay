# ConvesioPay Checkout Starters

Two runnable starters that accept payment through the ConvesioPay Checkout
API with the `@convesio/pay` SDK from `../sdk/checkout-js`:

| Starter         | Browser               | Server holding the secret key        |
| --------------- | --------------------- | ------------------------------------ |
| `nextjs-checkout` | Next.js page        | Next.js route handler (`/api/checkout`) |
| `react-checkout`  | Vite + React app    | Small Node server in `server/`       |

Both follow the same pattern, because a secret key must never reach a
browser:

1. The browser form sends only an amount to the app's own server endpoint.
2. The server converts the amount to minor units and calls
   `paymentLinks.create` with the SDK, using `CONVESIOPAY_SECRET_KEY` from
   its environment.
3. The server returns the payment link URL, and the browser redirects the
   customer to hosted payment. No card data touches either codebase.

## Shared setup

Requires Node.js 22.18 or later. Both starters install `@convesio/pay`
from npm (`^0.1.0`); no local SDK build is needed to run them. SDK source
and releases are managed in `../sdk/checkout-js`.

Then follow the README in the starter you picked (`nextjs-checkout` uses
`.env.local`, `react-checkout` uses `.env`). Both accept an optional
`CONVESIOPAY_BASE_URL` for the ConvesioPay test environment.

Copies of both starters are published in the public
`Convesio-Inc/convesiopay` repo under `starters/`, so integrators can clone
or copy them without access to this private repo.

## Production rules (both starters)

These starters demonstrate wiring, not a store. Before taking real payments:

- Price from your server-side catalog or order record. Never trust an amount
  sent by the browser.
- Store the returned payment link ID against the order.
- Confirm payment from a ConvesioPay webhook handled by your server (with
  signature verification), not from the customer's browser redirect.
- Keep the secret key in a secret store, scoped per environment, and rotate
  it if it is ever exposed. The SDK throws if constructed in a browser.

## Verify

Each starter has its own `package.json` scripts. From a starter folder:

```sh
npm test          # unit, handler, and form tests using @convesio/pay from npm
npm run typecheck
npm run lint
npm run build
```
