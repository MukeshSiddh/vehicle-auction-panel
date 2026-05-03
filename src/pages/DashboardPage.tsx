import { Link } from 'react-router-dom';

export default function DashboardPage() {
  const card = (to: string, title: string, desc: string) => (
    <Link to={to} style={{ border: '1px solid #eee', borderRadius: 8, padding: 16, textDecoration: 'none', color: '#111' }}>
      <div style={{ fontWeight: 700, marginBottom: 4 }}>{title}</div>
      <div style={{ color: '#666' }}>{desc}</div>
    </Link>
  );
  return (
    <div style={{ padding: 24 }}>
      <h1>Welcome</h1>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(220px,1fr))', gap: 12 }}>
        {card('/auctions', 'Browse Auctions', 'Discover ongoing auctions')}
        {card('/sell/new', 'Start Auction', 'List your car to sell')}
        {card('/my/bids', 'My Active Bids', 'Track auctions you bid on')}
        {card('/my/auctions', 'My Auctions', 'Manage your listings')}
      </div>
    </div>
  );
}


