// The shop's backend: everything that needs the NotifyHub API key lives here,
// never in the browser.
import { randomBytes } from 'node:crypto';
import express from 'express';
import { NotifyHubError } from '@notifyhubjs/node';
import { orderPlaced } from './order-notification.mjs';
import { findProduct, products } from './products.mjs';

/**
 * @param {object} options
 * @param {import('@notifyhubjs/node').NotifyHub} options.nh  the Node SDK client
 * @param {{ id: string, name: string, email: string }} options.customer
 *        the "logged-in" user (a real shop would take it from the session)
 * @param {string} options.notifyhubUrl  where the browser reaches NotifyHub
 * @param {string} options.mailpitUrl    the local test mailbox, for the UI link
 */
export function createApp({ nh, customer, notifyhubUrl, mailpitUrl }) {
  const app = express();
  app.use(express.json());

  /** Orders live in memory: restarting the demo starts a new shop. */
  const orders = new Map();

  // What the page needs to start: who is logged in, and where things are.
  app.get('/api/session', (_req, res) => {
    res.json({
      customer: { name: customer.name, email: customer.email },
      notifyhubUrl,
      mailpitUrl,
    });
  });

  // The bell asks for a token that opens the logged-in customer's inbox only.
  app.get('/api/inbox-token', async (_req, res) => {
    res.json(await nh.inbox.createToken(customer.id));
  });

  app.get('/api/products', (_req, res) => {
    res.json(products);
  });

  // "Buy": save the order, then one trigger() sends the email and rings the bell.
  app.post('/api/orders', async (req, res) => {
    const product = findProduct(req.body?.productId);
    if (!product) return res.status(400).json({ message: 'Unknown product' });

    const order = {
      // Random, not a counter: the id is part of the idempotency key, and a
      // restarted shop must not reuse an id NotifyHub has already seen.
      id: randomBytes(3).toString('hex').toUpperCase(),
      product,
      createdAt: new Date().toISOString(),
      notifications: [],
    };
    const result = await nh.trigger(orderPlaced(customer, order));
    order.notifications = result.notifications; // [{ channel, notificationId }]
    orders.set(order.id, order);
    res.status(201).json(await withDelivery(order));
  });

  // The order page: the order, plus where each notification is right now.
  app.get('/api/orders/:id', async (req, res) => {
    const order = orders.get(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });
    res.json(await withDelivery(order));
  });

  /** Adds each notification's live status (queued → processing → sent). */
  async function withDelivery(order) {
    const delivery = await Promise.all(
      order.notifications.map(async ({ channel, notificationId }) => {
        const n = await nh.notifications.get(notificationId);
        return {
          channel,
          status: n.status,
          provider: n.provider ?? null,
          error: n.lastError ?? null,
        };
      }),
    );
    const { notifications: _ids, ...rest } = order;
    return { ...rest, delivery };
  }

  // NotifyHub errors keep their status and message, so the page can show them.
  app.use((err, _req, res, _next) => {
    if (err instanceof NotifyHubError) {
      return res
        .status(err.status && err.status < 500 ? 502 : 503)
        .json({ message: `NotifyHub: ${err.message}` });
    }
    console.error(err);
    res.status(500).json({ message: 'Something went wrong' });
  });

  return app;
}
