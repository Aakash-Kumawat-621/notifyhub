/**
 * What the customer receives when they place an order: an email AND an in-app
 * message, sent with ONE trigger() call. The text uses Handlebars
 * placeholders; NotifyHub fills them from `payload` and `to`, and HTML-escapes
 * the values in the email's html.
 */
export function orderPlaced(customer, order) {
  return {
    event: 'order-placed',
    to: {
      subscriberId: customer.id, // whose inbox the bell shows
      email: customer.email, // where the email goes
      name: customer.name,
    },
    payload: {
      orderId: order.id,
      product: order.product.name,
      total: `$${order.product.price.toFixed(2)}`,
    },
    channels: {
      email: {
        subject: 'Order {{orderId}} confirmed',
        html: `
<div style="font-family:system-ui,sans-serif;max-width:480px;margin:auto">
  <h2>Thanks for your order, {{subscriber.name}}!</h2>
  <p>We've received order <b>{{orderId}}</b>:</p>
  <table style="width:100%;border-collapse:collapse">
    <tr><td style="padding:8px 0">{{product}}</td><td style="text-align:right"><b>{{total}}</b></td></tr>
  </table>
  <p>We'll let you know when it ships.</p>
  <p style="color:#666;font-size:13px">Demo Shop, powered by NotifyHub</p>
</div>`,
        text: 'Thanks for your order, {{subscriber.name}}!\n\nOrder {{orderId}}: {{product}}, {{total}}.\nWe will let you know when it ships.',
      },
      in_app: {
        title: 'Order {{orderId}} confirmed',
        body: '{{product}} · {{total}}. Check your email for the receipt.',
        actionUrl: '/orders/{{orderId}}', // opens the order page when clicked
      },
    },
    // Same order = same key: a retried request never sends twice.
    idempotencyKey: `order-${order.id}-placed`,
  };
}
