# Demo shop

Both NotifyHub channels working together: click **Buy**, and one API call
sends an order email **and** rings the in-app bell.

![The demo shop: an order was placed, the email is sent and the bell shows the new message](docs/screenshot.png)

- **Backend** (`server/`, Express): holds the API key and uses the
  [Node SDK](../../packages/node/README.md) to send the order notifications
  and create inbox tokens.
- **Frontend** (`src/`, React + Vite): the shop, with the
  [`<Bell />`](../../packages/react/README.md) from `@notifyhubjs/react` in the header.

## Run it

You need NotifyHub running locally (see
[Getting started](../../docs/getting-started.md)): in the repository root,
`npm run dev`. Emails go to its test mailbox, Mailpit.

Then, in a second terminal:

```bash
cd examples/demo-shop
npm install       # also builds packages/node and packages/react the first time
npm run setup     # logs in to NotifyHub (or creates your account) and saves a test API key in .env
npm run dev
```

Open **http://localhost:5174** and click **Buy**:

1. The order confirmation shows both notifications going from *queued* to *sent*.
2. The bell's badge goes up: open it and click the message to go to the order.
3. The receipt is in Mailpit: **http://localhost:8025** (the **Mailbox** link).

Open a second tab: reading a message in one updates the badge in the other.

## What's where

| File | Role |
|---|---|
| `server/order-notification.mjs` | **The interesting part**: the `trigger()` input with an `email` and an `in_app` channel |
| `server/app.mjs` | The shop's API: `POST /api/orders` (Buy), `GET /api/inbox-token` (for the bell), order status |
| `src/App.tsx` | `<NotifyHubProvider>` and `<Bell />`; a click on a message opens its order |
| `src/ShopPage.tsx`, `src/OrderPage.tsx` | The shop and the order page, with live delivery status |
| `scripts/setup.mjs` | `npm run setup`: gets an API key and writes `.env` |
| `test/demo.test.mjs` | `npm test`: buys something and checks the email and the bell, end to end |

## Good to know

- **One call, two channels.** Each channel becomes its own notification, and
  the order page follows both with `nh.notifications.get()`.
- **Retries are safe.** The order id is in the `idempotencyKey`, so the same
  order never notifies twice.
- **The browser never sees the API key.** The bell gets a short-lived
  subscriber token from `GET /api/inbox-token`, for the logged-in customer
  only (here a fixed demo customer, Sara).
- **Settings** (`.env`, see `.env.example`): `NOTIFYHUB_URL`,
  `NOTIFYHUB_API_KEY`, and optionally `MAILPIT_URL`, `DEMO_CUSTOMER_EMAIL`
  and `PORT` (backend, default 4100).

## Troubleshooting

| Problem | Fix |
|---|---|
| `npm run setup`: "Can't reach NotifyHub" | Start it: `npm run dev` in the repository root |
| `npm run setup`: "this server only allows the first account to sign up" | Use the email and password of your existing NotifyHub account |
| "NotifyHub: The email channel is not enabled on this server" | Set `EMAIL_PROVIDERS=smtp` in NotifyHub's `.env` (the default in `.env.example`) |
| The bell stays empty, "blocked by CORS policy" in the console | NotifyHub's `CORS_ORIGINS` must allow `http://localhost:5174` (the default `*` does) |
| Order email "Failed" | Is Mailpit running? `npm run infra:ps` in the repository root |
