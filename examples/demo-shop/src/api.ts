// Calls to the shop's own backend (server/app.mjs). The browser never talks to
// NotifyHub with an API key: only the bell does, with a subscriber token.

export interface Session {
  customer: { name: string; email: string };
  notifyhubUrl: string;
  mailpitUrl: string;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  emoji: string;
}

export type DeliveryStatus =
  'queued' | 'processing' | 'retrying' | 'sent' | 'failed';

export interface Order {
  id: string;
  product: Product;
  createdAt: string;
  delivery: {
    channel: 'email' | 'in_app';
    status: DeliveryStatus;
    provider: string | null;
    error: string | null;
  }[];
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(path, {
    ...init,
    headers: { 'content-type': 'application/json', ...init?.headers },
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok)
    throw new Error(body.message ?? `Request failed (${res.status})`);
  return body as T;
}

export const api = {
  session: () => request<Session>('/api/session'),
  products: () => request<Product[]>('/api/products'),
  order: (id: string) =>
    request<Order>(`/api/orders/${encodeURIComponent(id)}`),
  buy: (productId: string) =>
    request<Order>('/api/orders', {
      method: 'POST',
      body: JSON.stringify({ productId }),
    }),
  /** For <NotifyHubProvider getToken>: a token for the logged-in customer's inbox. */
  inboxToken: () =>
    request<{ token: string; expiresAt: string }>('/api/inbox-token'),
};

/** Sent and failed are final; anything else may still change. */
export const isSettled = (order: Order) =>
  order.delivery.every((d) => d.status === 'sent' || d.status === 'failed');
