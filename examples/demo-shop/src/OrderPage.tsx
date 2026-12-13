import { Delivery } from './Delivery';
import { useOrder } from './useOrder';

/** Where a bell notification leads: /orders/7F3A21. */
export function OrderPage({
  id,
  mailpitUrl,
  onBack,
}: {
  id: string;
  mailpitUrl: string;
  onBack: () => void;
}) {
  const { order, error } = useOrder(id);

  return (
    <main className="page">
      <button className="link" onClick={onBack}>
        ← Back to the shop
      </button>
      {error && (
        <p className="alert" role="alert">
          {error}
        </p>
      )}
      {order && (
        <>
          <h1>Order {order.id}</h1>
          <div className="order">
            <span className="product-image" aria-hidden="true">
              {order.product.emoji}
            </span>
            <div>
              <h2>{order.product.name}</h2>
              <p>
                ${order.product.price.toFixed(2)} · placed{' '}
                {new Date(order.createdAt).toLocaleTimeString()}
              </p>
            </div>
          </div>
          <h2>Notifications</h2>
          <Delivery order={order} mailpitUrl={mailpitUrl} />
        </>
      )}
    </main>
  );
}
