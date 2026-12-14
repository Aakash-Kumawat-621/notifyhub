// End-to-end check of the demo against a running NotifyHub (with email and
// in-app on, emails going to Mailpit):
//
//   npm test        # reads NOTIFYHUB_URL / NOTIFYHUB_API_KEY from .env
//
// It runs the shop's real backend (Node SDK), connects to the inbox the way
// the page does (@notifyhubjs/react's InboxClient, over the WebSocket), buys
// something, and checks that the email reached Mailpit and the bell rang.
import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { NotifyHub } from '@notifyhubjs/node';
import { InboxClient } from '@notifyhubjs/react';
import { createApp } from '../server/app.mjs';

const {
  NOTIFYHUB_URL = 'http://localhost:3000',
  NOTIFYHUB_API_KEY,
  MAILPIT_URL = 'http://localhost:8025',
} = process.env;
const customer = {
  id: `demo-test-${Date.now()}`, // a fresh inbox for every run
  name: 'Test Customer',
  email: 'demo-test@example.com',
};

let shop; // the backend's base URL
let server;
let inbox;

before(async () => {
  assert.ok(NOTIFYHUB_API_KEY, 'Set NOTIFYHUB_API_KEY (npm run setup)');
  const app = createApp({
    nh: new NotifyHub({ apiKey: NOTIFYHUB_API_KEY, baseUrl: NOTIFYHUB_URL }),
    customer,
    notifyhubUrl: NOTIFYHUB_URL,
    mailpitUrl: MAILPIT_URL,
  });
  await new Promise(
    (resolve) => (server = app.listen(0, '127.0.0.1', resolve)),
  );
  shop = `http://127.0.0.1:${server.address().port}`;
});

after(() => {
  inbox?.stop();
  server?.close();
});

test('the inbox connects with a token from the shop backend', async () => {
  inbox = new InboxClient({
    baseUrl: NOTIFYHUB_URL,
    getToken: () => get('/api/inbox-token'),
  });
  inbox.start();
  await until(
    () => inbox.getState().connected && inbox.getState().status === 'ready',
  );
  assert.equal(inbox.getState().unreadCount, 0);
});

test('Buy sends the order email and rings the bell', async () => {
  const products = await get('/api/products');
  const res = await fetch(`${shop}/api/orders`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ productId: products[0].id }),
  });
  assert.equal(res.status, 201);
  const order = await res.json();
  assert.deepEqual(order.delivery.map((d) => d.channel).sort(), [
    'email',
    'in_app',
  ]);

  // Both notifications are delivered (the shop polls the Node SDK for this).
  const settled = await until(async () => {
    const o = await get(`/api/orders/${order.id}`);
    return (
      o.delivery.every((d) => d.status === 'sent' || d.status === 'failed') && o
    );
  });
  for (const d of settled.delivery)
    assert.equal(d.status, 'sent', `${d.channel}: ${d.error}`);

  // The bell rang: the message arrived live over the WebSocket.
  const message = await until(() =>
    inbox
      .getState()
      .messages.find((m) => m.actionUrl === `/orders/${order.id}`),
  );
  assert.equal(message.title, `Order ${order.id} confirmed`);
  assert.match(message.body, new RegExp(products[0].name));
  assert.equal(inbox.getState().unreadCount, 1);

  // The email is in Mailpit.
  const mail = await until(async () => {
    const query = encodeURIComponent(`subject:"Order ${order.id} confirmed"`);
    const r = await fetch(`${MAILPIT_URL}/api/v1/search?query=${query}`);
    return (await r.json()).messages?.[0];
  });
  assert.equal(mail.To[0].Address, customer.email);
});

test('clicking the message marks it read', async () => {
  const [message] = inbox.getState().messages;
  await inbox.markRead(message.id);
  assert.equal(inbox.getState().unreadCount, 0);
});

test('an unknown product is refused', async () => {
  const res = await fetch(`${shop}/api/orders`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ productId: 'nope' }),
  });
  assert.equal(res.status, 400);
});

async function get(path) {
  const res = await fetch(`${shop}${path}`);
  assert.ok(res.ok, `GET ${path}: ${res.status} ${await res.clone().text()}`);
  return res.json();
}

/** Retries `check` until it returns something truthy (or 15 s pass). */
async function until(check, timeoutMs = 15_000) {
  const deadline = Date.now() + timeoutMs;
  for (;;) {
    const value = await check();
    if (value) return value;
    if (Date.now() > deadline)
      throw new Error(`Timed out waiting for: ${check}`);
    await new Promise((r) => setTimeout(r, 200));
  }
}
