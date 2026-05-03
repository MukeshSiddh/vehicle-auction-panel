import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getAuctions } from '../services/api';

type AuctionSummary = {
  auctionId: string;
  carId: string;
  make: string;
  model: string;
  year: number;
  basePrice: string;
  highestAmount: string | null;
  endTime: string;
};

type Page<T> = {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
};

export default function AuctionsPage() {
  const [page, setPage] = useState<Page<AuctionSummary> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getAuctions(0, 20)
      .then(setPage)
      .catch((e) => setError(e.message ?? 'Failed to load'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div style={{ padding: 24 }}>Loading auctions…</div>;
  if (error) return <div style={{ padding: 24, color: 'crimson' }}>{error}</div>;
  if (!page) return null;

  return (
    <div style={{ padding: 24, fontFamily: 'system-ui, sans-serif' }}>
      <h1>Open Auctions</h1>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr>
            <th style={{ textAlign: 'left', borderBottom: '1px solid #ddd', padding: 8 }}>Car</th>
            <th style={{ textAlign: 'left', borderBottom: '1px solid #ddd', padding: 8 }}>Base</th>
            <th style={{ textAlign: 'left', borderBottom: '1px solid #ddd', padding: 8 }}>Highest</th>
            <th style={{ textAlign: 'left', borderBottom: '1px solid #ddd', padding: 8 }}>Ends</th>
          </tr>
        </thead>
        <tbody>
          {page.content.map((a) => (
            <tr key={a.auctionId}>
              <td style={{ padding: 8 }}>
                <Link to={`/auctions/${a.auctionId}`}>{a.make} {a.model} ({a.year})</Link>
              </td>
              <td style={{ padding: 8 }}>{a.basePrice}</td>
              <td style={{ padding: 8 }}>{a.highestAmount ?? '—'}</td>
              <td style={{ padding: 8 }}>{new Date(a.endTime).toLocaleString()}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}


