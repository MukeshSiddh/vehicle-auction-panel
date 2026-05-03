import { CSSProperties, Fragment, useEffect, useState } from 'react';
import { useAuth } from '../state/auth';

type BidderInfo = {
  userId: string;
  name: string;
  email: string;
  phone: string;
};

type BidSummary = {
  bidId: string;
  amount: string | number;
  placedAt: string;
  bidder: BidderInfo | null;
};

type MyAuctionSummary = {
  auctionId: string;
  title: string;
  basePrice: string | number;
  highestBid: string | number;
  highestBidder: BidderInfo | null;
  endTime: string;
  bidHistory: BidSummary[];
};

type Page<T> = {
  content: T[];
};

export default function MyAuctionsPage() {
  const { user } = useAuth();
  const [data, setData] = useState<Page<MyAuctionSummary> | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [historyExpanded, setHistoryExpanded] = useState<Record<string, boolean>>({});
  const [endDrafts, setEndDrafts] = useState<Record<string, string>>({});
  const [savingEnd, setSavingEnd] = useState<Record<string, boolean>>({});
  const [banner, setBanner] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    if (!user) return;
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`/api/auctions/mine?sellerId=${encodeURIComponent(user.id)}`);
        if (!res.ok) throw new Error(`Failed to load auctions (${res.status})`);
        const payload = await res.json();
        setData(payload);
        const items: MyAuctionSummary[] = Array.isArray(payload.content) ? payload.content : [];
        const drafts = Object.fromEntries(
          items.map((a: MyAuctionSummary) => [a.auctionId, toLocalInputValue(a.endTime)])
        );
        setEndDrafts(drafts);
      } catch (err: any) {
        setError(err?.message ?? 'Failed to load auctions');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [user]);

  useEffect(() => {
    if (!banner) return;
    const id = setTimeout(() => setBanner(null), banner.type === 'success' ? 2500 : 4000);
    return () => clearTimeout(id);
  }, [banner]);

  if (!user) return <div style={{ padding: 24 }}>Please sign in</div>;
  if (error) return <div style={{ padding: 24, color: 'crimson' }}>{error}</div>;
  if (!data || loading) return <div style={{ padding: 24 }}>Loading…</div>;

  const toggleHighest = (id: string) => {
    setExpanded(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleHistory = (id: string) => {
    setHistoryExpanded(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const onDraftChange = (id: string, value: string) => {
    setEndDrafts(prev => ({ ...prev, [id]: value }));
  };

  const submitEndTime = async (auction: MyAuctionSummary) => {
    if (!user) return;
    const draftValue = endDrafts[auction.auctionId];
    if (!draftValue) return;
    const iso = fromLocalInputValue(draftValue);
    if (new Date(iso) <= new Date(auction.endTime)) {
      setBanner({ type: 'error', text: 'Please choose a later time to extend the auction.' });
      return;
    }
    setSavingEnd(prev => ({ ...prev, [auction.auctionId]: true }));
    setBanner(null);
    try {
      const res = await fetch(`/api/auctions/${auction.auctionId}/end-time`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ requesterId: user.id, newEndTime: iso })
      });
      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || 'Failed to update end time');
      }
      const updated = await res.json();
      setData(prev => {
        if (!prev) return prev;
        return {
          ...prev,
          content: prev.content.map(a => (a.auctionId === updated.auctionId ? updated : a))
        };
      });
      setEndDrafts(prev => ({ ...prev, [auction.auctionId]: toLocalInputValue(updated.endTime) }));
      setBanner({ type: 'success', text: 'Auction end time updated successfully.' });
    } catch (err: any) {
      setBanner({ type: 'error', text: err?.message ?? 'Failed to update end time' });
    } finally {
      setSavingEnd(prev => ({ ...prev, [auction.auctionId]: false }));
    }
  };

  return (
    <div style={{ padding: 24 }}>
      <h1>My Auctions</h1>
      {banner && (
        <div style={{
          marginBottom: 12,
          color: banner.type === 'success' ? '#0a7f34' : '#c1121f'
        }}>
          {banner.text}
        </div>
      )}
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr>
            <th style={thStyle}>Auction</th>
            <th style={thStyle}>Base Price</th>
            <th style={thStyle}>Highest Bid</th>
            <th style={thStyle}>End Time</th>
          </tr>
        </thead>
        <tbody>
          {data.content?.map((auction) => (
            <Fragment key={auction.auctionId}>
              <tr>
                <td style={tdStyle}>
                  <div style={{ fontWeight: 600 }}>{auction.title}</div>
                  <div style={{ fontSize: 12, color: '#555' }}>Auction ID: {auction.auctionId}</div>
                  {auction.bidHistory?.length ? (
                    <button
                      onClick={() => toggleHistory(auction.auctionId)}
                      style={{ ...linkButtonStyle, marginTop: 8 }}
                    >
                      {historyExpanded[auction.auctionId] ? 'Hide Bid History' : 'Show Bid History'}
                    </button>
                  ) : null}
                </td>
                <td style={tdStyle}>{formatCurrency(auction.basePrice)}</td>
                <td style={tdStyle}>
                  {auction.highestBid && Number(auction.highestBid) > 0 ? (
                    <>
                      <button onClick={() => toggleHighest(auction.auctionId)} style={linkButtonStyle}>
                        {formatCurrency(auction.highestBid)} {expanded[auction.auctionId] ? '▲' : '▼'}
                      </button>
                      {expanded[auction.auctionId] && auction.highestBidder && (
                        <div style={cardStyle}>
                          <div><strong>{auction.highestBidder.name}</strong></div>
                          <div>Email: {auction.highestBidder.email}</div>
                          <div>Phone: {auction.highestBidder.phone}</div>
                        </div>
                      )}
                    </>
                  ) : (
                    '—'
                  )}
                </td>
                <td style={tdStyle}>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                    <input
                      type="datetime-local"
                      value={endDrafts[auction.auctionId] ?? toLocalInputValue(auction.endTime)}
                      onChange={(e) => onDraftChange(auction.auctionId, e.target.value)}
                    />
                    <button
                      onClick={() => submitEndTime(auction)}
                      disabled={savingEnd[auction.auctionId]}
                    >
                      {savingEnd[auction.auctionId] ? 'Saving…' : 'Update'}
                    </button>
                  </div>
                  <div style={{ fontSize: 12, color: '#555' }}>
                    Current: {new Date(auction.endTime).toLocaleString()}
                  </div>
                </td>
              </tr>
              {historyExpanded[auction.auctionId] && (auction.bidHistory?.length ?? 0) > 0 && (
                <tr>
                  <td colSpan={4} style={{ padding: '12px 8px 24px 8px', backgroundColor: '#fafafa' }}>
                    <div style={{ fontWeight: 600, marginBottom: 8 }}>Bid History</div>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
                      <thead>
                        <tr>
                          <th style={innerTh}>Bidder</th>
                          <th style={innerTh}>Amount</th>
                          <th style={innerTh}>Time</th>
                        </tr>
                      </thead>
                      <tbody>
                        {auction.bidHistory.map((bid) => (
                          <tr key={bid.bidId}>
                            <td style={innerTd}>
                              {bid.bidder
                                ? (
                                  <>
                                    <div>{bid.bidder.name}</div>
                                    <div style={{ fontSize: 12, color: '#666' }}>{bid.bidder.email} · {bid.bidder.phone}</div>
                                  </>
                                )
                                : 'Bidder details hidden'}
                            </td>
                            <td style={innerTd}>{formatCurrency(bid.amount)}</td>
                            <td style={innerTd}>{new Date(bid.placedAt).toLocaleString()}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </td>
                </tr>
              )}
            </Fragment>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const thStyle: CSSProperties = {
  textAlign: 'left',
  borderBottom: '2px solid #ddd',
  padding: '12px 8px',
  backgroundColor: '#f5f5f5'
};

const tdStyle: CSSProperties = {
  padding: '12px 8px',
  verticalAlign: 'top',
  borderBottom: '1px solid #eee'
};

const innerTh: CSSProperties = {
  textAlign: 'left',
  borderBottom: '1px solid #ddd',
  padding: '8px 6px'
};

const innerTd: CSSProperties = {
  padding: '8px 6px',
  borderBottom: '1px solid #eee',
  verticalAlign: 'top'
};

const linkButtonStyle: CSSProperties = {
  padding: '4px 8px',
  backgroundColor: 'transparent',
  border: '1px solid #0b5ed7',
  color: '#0b5ed7',
  borderRadius: 4,
  cursor: 'pointer'
};

const cardStyle: CSSProperties = {
  marginTop: 8,
  padding: 8,
  border: '1px solid #ddd',
  borderRadius: 4,
  backgroundColor: '#fff',
  fontSize: 13,
  lineHeight: 1.4
};

const INR_FORMATTER = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 });

function formatCurrency(value: string | number) {
  const num = typeof value === 'number' ? value : Number(value);
  if (Number.isFinite(num)) return INR_FORMATTER.format(num);
  return typeof value === 'string' ? value : '—';
}

const toLocalInputValue = (iso: string) => {
  if (!iso) return '';
  const date = new Date(iso);
  const offset = date.getTimezoneOffset();
  const local = new Date(date.getTime() - offset * 60000);
  return local.toISOString().slice(0, 16);
};

const fromLocalInputValue = (value: string) => {
  const local = new Date(value);
  const offset = local.getTimezoneOffset();
  const utc = new Date(local.getTime() + offset * 60000);
  return utc.toISOString();
};
