import { useEffect, useState } from 'react';
import { api, type Order, type Product } from './api';
import { Delivery } from './Delivery';
import { useOrder } from './useOrder';

/** The catalogue. "Buy" places an order: one email + one bell notification. */
export function ShopPage({ mailpitUrl }: { mailpitUrl: string }) {
  const [products, setProducts] = useState<Product[]>([]);
  const [buying, setBuying] = useState<string>();
  const [lastOrder, setLastOrder] = useState<Order>();
  const [error, setError] = useState<string>();

  useEffect(() => {
    api.products().then(setProducts, (err: Error) => setError(err.message));
  }, []);

  const buy = async (product: Product) => {
    setBuying(product.id);
    setError(undefined);
    try {
      setLastOrder(await api.buy(product.id));
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBuying(undefined);
    }
  };

  return (
    <main className="page">
      <h1>Demo Shop</h1>
      <p className="lead">
        Buy something. NotifyHub sends you an order email and rings the bell,
        from one API call.
      </p>

      {error && (
        <p className="alert" role="alert">
          {error}
        </p>
      )}
      {lastOrder && (
        <LastOrder
          key={lastOrder.id}
          initial={lastOrder}
          mailpitUrl={mailpitUrl}
        />
      )}

      <ul className="products">
        {products.map((p) => (
          <li key={p.id} className="product">
            <span className="product-image" aria-hidden="true">
              {p.emoji}
            </span>
            <h2>{p.name}</h2>
            <p>{p.description}</p>
            <div className="product-buy">
              <strong>${p.price.toFixed(2)}</strong>
              <button
                className="primary"
                onClick={() => void buy(p)}
                disabled={buying !== undefined}
              >
                {buying === p.id ? 'Buying…' : 'Buy'}
              </button>
            </div>
          </li>
        ))}
      </ul>
    </main>
  );
}

function LastOrder({
  initial,
  mailpitUrl,
}: {
  initial: Order;
  mailpitUrl: string;
}) {
  const { order = initial } = useOrder(initial.id, initial);
  return (
    <section className="confirmation" aria-live="polite">
      <h2>
        Order {order.id} placed: {order.product.name}
      </h2>
      <Delivery order={order} mailpitUrl={mailpitUrl} />
    </section>
  );
}
