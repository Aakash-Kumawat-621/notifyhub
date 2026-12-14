import { Bell, NotifyHubProvider } from '@notifyhubjs/react';
import { useEffect, useState } from 'react';
import { api, type Session } from './api';
import { OrderPage } from './OrderPage';
import { usePath } from './router';
import { ShopPage } from './ShopPage';

export function App() {
  const [session, setSession] = useState<Session>();
  const [error, setError] = useState<string>();
  const [path, navigate] = usePath();

  useEffect(() => {
    api.session().then(setSession, (err: Error) => setError(err.message));
  }, []);

  if (error)
    return (
      <p className="page alert">Can't reach the shop's backend: {error}</p>
    );
  if (!session) return <p className="page">Loading…</p>;

  const orderId = path.match(/^\/orders\/([^/]+)$/)?.[1];

  return (
    // One inbox per customer: `key` starts a fresh one if someone else logs in.
    <NotifyHubProvider
      key={session.customer.email}
      baseUrl={session.notifyhubUrl}
      getToken={api.inboxToken}
    >
      <header className="topbar">
        <button className="logo" onClick={() => navigate('/')}>
          🛍️ Demo Shop
        </button>
        <nav>
          <a href={session.mailpitUrl} target="_blank" rel="noreferrer">
            Mailbox
          </a>
          <span className="customer">Hi, {session.customer.name}</span>
          {/* A click on a message opens its actionUrl (/orders/7F3A21) in the app. */}
          <Bell
            onNotificationClick={(m) => m.actionUrl && navigate(m.actionUrl)}
          />
        </nav>
      </header>

      {orderId ? (
        <OrderPage
          id={decodeURIComponent(orderId)}
          mailpitUrl={session.mailpitUrl}
          onBack={() => navigate('/')}
        />
      ) : (
        <ShopPage mailpitUrl={session.mailpitUrl} />
      )}
    </NotifyHubProvider>
  );
}
