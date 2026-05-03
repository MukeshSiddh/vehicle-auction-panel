import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../state/auth';

type MyBidSummary = {
  auctionId: string;
  title: string;
  myLatestBid: number | string;
  currentHighest: number | string;
  endsAt: string;
};

export default function MyBidsPage() {
  const { user } = useAuth();
  const [items, setItems] = useState<MyBidSummary[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const load = () => {
    if (!user) return;
    setLoading(true);
    setError(null);
    fetch(`/api/bids/mine?userId=${encodeURIComponent(user.id)}`)
      .then(r => {
        if (!r.ok) {
          throw new Error(`Request failed with status ${r.status}`);
        }
        return r.json();
      })
      .then(data => {
        if (Array.isArray(data)) {
          setItems(data);
          return;
        }
        if (Array.isArray(data?.content)) {
          setItems(data.content);
          return;
        }
        throw new Error('Unexpected response shape while loading bids');
      })
      .catch(e => {
        setItems([]);
        setError(e instanceof Error ? e.message : String(e));
      })
      .finally(() => setLoading(false));
  };
  useEffect(load, [user]);

  if (!user) return <div style={{ padding: 24 }}>Please sign in</div>;

  return (
    <div style={{ padding: 24 }}>
      <h1>My Active Bids</h1>
      <button onClick={load} style={{ marginBottom: 8 }} disabled={loading}>
        {loading ? 'Refreshing…' : 'Refresh'}
      </button>
      {error && <div style={{ marginBottom: 12, color: 'crimson' }}>{error}</div>}
      {loading && !items.length && <div style={{ padding: 8 }}>Loading…</div>}
      {!items.length && !loading && !error && (
        <div style={{ padding: 8 }}>No bids placed yet.</div>
      )}
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr>
            <th style={{ textAlign: 'left', borderBottom: '1px solid #ddd', padding: 8 }}>Auction</th>
            <th style={{ textAlign: 'left', borderBottom: '1px solid #ddd', padding: 8 }}>My Latest</th>
            <th style={{ textAlign: 'left', borderBottom: '1px solid #ddd', padding: 8 }}>Highest</th>
            <th style={{ textAlign: 'left', borderBottom: '1px solid #ddd', padding: 8 }}>Ends</th>
          </tr>
        </thead>
        <tbody>
          {items.map((it) => (
            <tr key={it.auctionId}>
              <td style={{ padding: 8 }}>
                <Link to={`/auctions/${it.auctionId}`} style={{ color: '#0b5ed7', textDecoration: 'none' }}>
                  {it.title}
                </Link>
              </td>
              <td style={{ padding: 8 }}>{it.myLatestBid}</td>
              <td style={{ padding: 8 }}>{it.currentHighest}</td>
              <td style={{ padding: 8 }}>{new Date(it.endsAt).toLocaleString()}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
