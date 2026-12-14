// Starts the shop's backend. Settings come from .env (see .env.example);
// `npm run setup` writes them for you.
import { NotifyHub } from '@notifyhubjs/node';
import { createApp } from './app.mjs';

const {
  NOTIFYHUB_URL = 'http://localhost:3000',
  NOTIFYHUB_API_KEY,
  MAILPIT_URL = 'http://localhost:8025',
  DEMO_CUSTOMER_EMAIL = 'sara@example.com',
  PORT = '4100',
} = process.env;

if (!NOTIFYHUB_API_KEY) {
  console.error(
    'No NOTIFYHUB_API_KEY: run `npm run setup` first (see README.md)',
  );
  process.exit(1);
}

const app = createApp({
  nh: new NotifyHub({ apiKey: NOTIFYHUB_API_KEY, baseUrl: NOTIFYHUB_URL }),
  // Pretend this customer is logged in.
  customer: { id: 'demo-customer', name: 'Sara', email: DEMO_CUSTOMER_EMAIL },
  notifyhubUrl: NOTIFYHUB_URL,
  mailpitUrl: MAILPIT_URL,
});

// This machine only: the backend holds your API key.
app.listen(Number(PORT), '127.0.0.1', () => {
  console.log(`Demo shop backend on http://localhost:${PORT}`);
});
