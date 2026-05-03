import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useAuth } from '../state/auth';

export default function BiddersPage() {
  const { id = '' } = useParams();
  const { user } = useAuth();
  const [rows, setRows] = useState<any[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user || !id) return;
    fetch(`/api/auctions/${id}/bidders?requesterId=${encodeURIComponent(user.id)}`)
      .then(r => r.ok ? r.json() : Promise.reject(r))
      .then(setRows)
      .catch(async (e) => {
        try { const j = await e.json(); setError(j.error || 'Unauthorized'); }
        catch { setError('Unauthorized'); }
      });
  }, [user, id]);

  if (!user) return <div style={{ padding: 24 }}>Please sign in</div>;
  if (error) return <div style={{ padding: 24, color: 'crimson' }}>{error}</div>;
  if (!rows) return <div style={{ padding: 24 }}>Loading…</div>;

  return (
    <div style={{ padding: 24 }}>
      <h1>Bidders</h1>
      <table>
        <thead><tr><th>Bidder</th><th>Amount</th><th>Time</th></tr></thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}><td>{r.bidderMasked}</td><td>{r.amount}</td><td>{new Date(r.placedAt).toLocaleString()}</td></tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}


