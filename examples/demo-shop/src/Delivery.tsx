import type { Order } from './api';

const CHANNEL_LABEL = {
  email: 'Order email',
  in_app: 'Bell notification',
} as const;

const STATUS_LABEL = {
  queued: 'Queued',
  processing: 'Sending…',
  retrying: 'Retrying…',
  sent: 'Sent',
  failed: 'Failed',
} as const;

/** Where each notification of an order is: queued → sending → sent. */
export function Delivery({
  order,
  mailpitUrl,
}: {
  order: Order;
  mailpitUrl: string;
}) {
  return (
    <ul className="delivery">
      {order.delivery.map((d) => (
        <li key={d.channel} data-status={d.status}>
          <span className="delivery-dot" aria-hidden="true" />
          <span>
            <strong>{CHANNEL_LABEL[d.channel]}</strong>:{' '}
            {STATUS_LABEL[d.status]}
            {d.status === 'sent' && d.channel === 'email' && (
              <>
                {' '}
                via {d.provider} ·{' '}
                <a href={mailpitUrl} target="_blank" rel="noreferrer">
                  open the mailbox
                </a>
              </>
            )}
            {d.status === 'sent' && d.channel === 'in_app' && (
              <> · the bell rang ↗</>
            )}
            {d.error && <span className="delivery-error"> ({d.error})</span>}
          </span>
        </li>
      ))}
    </ul>
  );
}
