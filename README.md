# ConvesioPay Developer Resources

<p align="center">
  <img src="https://theneo-prod-public.s3.us-east-1.amazonaws.com/cddf33e1-5613-4b60-b7d4-b60b46f35e74.png" alt="ConvesioPay" height="60" />
</p>

<p align="center">
  <strong>OpenAPI specs, SDKs, and starter apps for the ConvesioPay API.</strong><br/>
  Enterprise payment orchestration — built for developers.
</p>

<p align="center">
  <a href="https://docs.convesiopay.com">Developer Hub</a> ·
  <a href="https://convesiopay.com/auth/sign-up">Create Account</a> ·
  <a href="https://convesiopay.com">convesiopay.com</a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/OpenAPI-3.0-blue?style=flat-square&logo=openapiinitiative&logoColor=white" />
  <img src="https://img.shields.io/badge/Status-Active-brightgreen?style=flat-square" />
</p>

---

## Overview

ConvesioPay is an enterprise payments platform designed to reduce risk and increase revenue. Our API gives you everything you need to accept payments, manage transactions, and build seamless checkout experiences — with white-glove support and best-in-class infrastructure.

This repository contains **official developer resources** for the ConvesioPay API — including OpenAPI specifications, SDKs, and starter apps — enabling developers and AI coding tools to integrate quickly and confidently.

---

## API Reference

| API | Description | Spec |
|-----|-------------|------|
| **Checkout API** | Full payment integration — accept cards, wallets, and alternative payment methods | [Docs](https://docs.convesiopay.com/convesiopay-payment-checkout-integration-api) · [`checkout/openapi_spec.json`](./checkout/openapi_spec.json) |
| **Payment Links API** | No-code payment collection — generate shareable payment links instantly | [Docs](https://docs.convesiopay.com/convesiopay-payment-links-integration-api) |
| **Platform API** | Onboard and manage sub-merchants from your own product | [Docs](https://docs.convesiopay.com/convesiopay-for-platforms-api) · [`platform/openapi_spec.json`](./platform/openapi_spec.json) |

---

## SDKs and Starters

The official JavaScript/TypeScript SDK is published on npm as [`@convesio/pay`](https://www.npmjs.com/package/@convesio/pay) (Apache-2.0, server-side only):

```bash
npm install @convesio/pay
```

| Resource | Description |
| --- | --- |
| [Next.js Starter](./starters/nextjs-checkout) | Checkout example built with Next.js; the SDK is called from a server route handler |
| [React Starter](./starters/react-checkout) | Checkout example built with React plus a small Node server that holds the secret key |

Both starters create a payment link on their own server and redirect the customer to hosted payment, so no secret key ever reaches the browser. See each starter's README to run it.

---

## Getting Started

### 1. Create a ConvesioPay Account

Sign up at **[app.convesiopay.com/register](https://convesiopay.com/auth/sign-up)** to get your API keys. New accounts include a full sandbox environment for testing.

### 2. Explore the Developer Hub

Our full developer documentation — including guides, quickstarts, and interactive API reference — lives at:

**[docs.convesiopay.com](https://docs.convesiopay.com)**

### 3. Read the Checkout API Reference

The full Checkout API reference — with endpoint descriptions, request/response 
examples, and interactive try-it console — is available at:

**[docs.convesiopay.com/convesiopay-payment-checkout-integration-api](https://docs.convesiopay.com/convesiopay-payment-checkout-integration-api)**

### 4. Or Just Use the OpenAPI Spec

Import the spec directly into your tool of choice using the raw URL:

```
https://raw.githubusercontent.com/Convesio-Inc/convesiopay/refs/heads/main/checkout/openapi_spec.json
```

---

## Using the Spec

### Postman

1. Open Postman → **Import**
2. Paste the raw spec URL above
3. Postman will generate a full collection with all endpoints, parameters, and examples

> Prefer a ready-made collection? Import [`checkout/postman_collection.json`](./checkout/postman_collection.json) from this repo instead of generating one.

### Cursor / AI Coding Tools

Drop the raw spec URL into your Cursor project context, or reference it directly in a prompt:

```
Use the ConvesioPay OpenAPI spec at:
https://raw.githubusercontent.com/Convesio-Inc/convesiopay/refs/heads/main/checkout/openapi_spec.json
```

Cursor, Claude, GitHub Copilot, and other AI tools will use the spec to generate accurate integration code against our API.

### Code Generation (OpenAPI Generator)

```bash
npx @openapitools/openapi-generator-cli generate \
  -i https://raw.githubusercontent.com/Convesio-Inc/convesiopay/refs/heads/main/checkout/openapi_spec.json \
  -g typescript-axios \
  -o ./convesiopay-client
```

---

## Developer Resources

> More resources are being added actively. Watch this repo to stay updated.

| Resource | Status | Description |
|----------|--------|-------------|
| [Developer Hub](https://docs.convesiopay.com) | ✅ Live | Full API reference and guides |
| OpenAPI Spec (Checkout API) | ✅ Live | This repository |
| [Postman Collection](./checkout/postman_collection.json) | ✅ Live | Pre-built collection for all endpoints |
| [JavaScript / TypeScript SDK](https://www.npmjs.com/package/@convesio/pay) | ✅ Live | Official `@convesio/pay` npm package (Apache-2.0) |
| [Next.js Starter App](./starters/nextjs-checkout) | ✅ Live | Full integration example with Next.js |
| [React.js Starter App](./starters/react-checkout) | ✅ Live | Lightweight React integration example |

---

## Authentication

* **apiKey** - Identifies the requesting account, can be used client side.
* **secretKey** - Required secure credential for all backend requests, must NOT be exposed client side.

Retrieve your API keys from the [ConvesioPay Dashboard](https://convesiopay.com/advanced-settings).
All necessary credentials (ie secret key and API key) can be generated and viewed in the Advanced Settings page of the dashboard.

---

## Environments

| Environment | Base URL |
|-------------|----------|
| **Sandbox** | `https://api-qa.convesiopay.com/v1` |
| **Production** | `https://api.convesiopay.com/v1` |

Use the sandbox environment for all development and testing. Sandbox transactions are simulated and never result in real charges.

---

## Support

- 📖 **Docs:** [docs.convesiopay.com](https://docs.convesiopay.com)
- 🌐 **Website:** [convesio.com/pay](https://convesio.com/pay)
- 💬 **Support:** [convesio.com/contact-us/](https://convesio.com/contact-us/)

---

## Updates

The spec in this repository is updated in sync with the ConvesioPay API. We recommend watching this repo or pinning to a specific release tag for production integrations.

---

<p align="center">
  Built with ❤️ by the <a href="https://convesiopay.com">ConvesioPay</a> team
</p>
