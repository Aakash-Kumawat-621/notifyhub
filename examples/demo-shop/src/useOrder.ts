import { useEffect, useState } from 'react';
import { api, isSettled, type Order } from './api';

const POLL_MS = 700;

/**
 * An order and the live delivery status of its notifications: refreshed until
 * both the email and the in-app message are sent (or failed).
 */
export function useOrder(id: string, initial?: Order) {
  const [order, setOrder] = useState<Order | undefined>(initial);
  const [error, setError] = useState<string>();

  useEffect(() => {
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout>;

    const load = async () => {
      try {
        const next = await api.order(id);
        if (cancelled) return;
        setOrder(next);
        setError(undefined);
        if (!isSettled(next)) timer = setTimeout(load, POLL_MS);
      } catch (err) {
        if (!cancelled) setError((err as Error).message);
      }
    };

    if (initial && isSettled(initial)) setOrder(initial);
    else void load();
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [id, initial]);

  return { order, error };
}
