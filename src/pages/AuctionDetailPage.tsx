import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getAuctionDetail, getHighestBid, placeBid } from '../services/api';
import { useAuth } from '../state/auth';

type BidHistoryEntry = {
  bidId: string;
  amount: string;
  placedAt: string;
  bidderMasked: string;
  bidderName?: string;
  bidderEmail?: string;
  bidderPhone?: string;
};

export default function AuctionDetailPage() {
  const { id = '' } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [highest, setHighest] = useState<string>('');
  const [detail, setDetail] = useState<Awaited<ReturnType<typeof getAuctionDetail>> | null>(null);
  const [amount, setAmount] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);
  const [history, setHistory] = useState<BidHistoryEntry[] | null>(null);

  useEffect(() => {
    if (!id) return;
    Promise.all([getAuctionDetail(id), getHighestBid(id)])
      .then(([d, v]) => { setDetail(d); setHighest(v.highestAmount ?? '0'); })
      .catch((e) => setError(e.message ?? 'Failed to load auction'));
  }, [id]);

  const loadHistory = useCallback(async () => {
    if (!user || !id) return;
    try {
      const r = await fetch(`/api/auctions/${id}/bidders?requesterId=${encodeURIComponent(user.id)}`);
      if (!r.ok) throw new Error('Failed to load bid history');
      const data = await r.json();
      setHistory(data);
    } catch (err: any) {
      setHistory([]);
      setError(err?.message ?? 'Failed to load bid history');
    }
  }, [user, id]);

  useEffect(() => {
    if (!user) setHistory(null);
  }, [user]);

  useEffect(() => {
    if (user) loadHistory();
  }, [user, loadHistory]);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id) return;
    setSubmitting(true);
    setError(null);
    setOk(null);
    try {
      const res = await placeBid(id, {
        userId: user?.id || '22222222-2222-2222-2222-222222222222',
        amount: amount
      });
      setOk(`Bid placed: ${res.amount}`);
      setAmount('');
      const hb = await getHighestBid(id);
      setHighest(hb.highestAmount ?? '0');
      if (user) await loadHistory();
    } catch (e: any) {
      setError(e?.response?.data?.error ?? e.message ?? 'Failed to place bid');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ padding: 24, fontFamily: 'system-ui, sans-serif' }}>
      <button onClick={() => navigate(-1)} style={{ marginBottom: 16 }}>&larr; Back</button>
      <h1>{detail ? `${detail.car.make} ${detail.car.model} (${detail.car.year})` : `Auction ${id}`}</h1>
      {detail && (
        <div style={{ marginBottom: 12 }}>
          <div>Status: {detail.status}</div>
          <div>Ends: {new Date(detail.endTime).toLocaleString()}</div>
          <div>Base/Reserve: {detail.basePrice} / {detail.reservePrice}</div>
          <div>Seller: {detail.sellerMasked}</div>
        </div>
      )}
      <p>Highest bid: <strong>{highest || '—'}</strong></p>
      <form onSubmit={onSubmit} style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
        <input
          type="number"
          step="0.01"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="Your bid"
          required
        />
        <button type="submit" disabled={submitting}>{submitting ? 'Placing…' : 'Place bid'}</button>
      </form>
      {ok && <div style={{ color: 'green', marginTop: 8 }}>{ok}</div>}
      {error && <div style={{ color: 'crimson', marginTop: 8 }}>{error}</div>}
      {history && history.length > 0 && (
        <div style={{ marginTop: 16 }}>
          <h2>Bid History</h2>
          <table>
            <thead><tr><th>Bidder</th><th>Amount</th><th>Time</th></tr></thead>
            <tbody>
              {history.map((h, i) => (
                <tr key={h.bidId ?? i}>
                  <td>
                    <div>{h.bidderMasked}</div>
                    {h.bidderName && (
                      <div style={{ fontSize: 12, color: '#555' }}>
                        {h.bidderName} · {h.bidderEmail}{h.bidderPhone ? ` · ${h.bidderPhone}` : ''}
                      </div>
                    )}
                  </td>
                  <td>{h.amount}</td>
                  <td>{new Date(h.placedAt).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

