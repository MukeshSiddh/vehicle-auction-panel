import { Outlet, Link } from 'react-router-dom';

export default function AuthLayout() {
  return (
    <div style={{ display: 'grid', placeItems: 'center', minHeight: '100vh', fontFamily: 'system-ui, sans-serif' }}>
      <div style={{ width: 420, padding: 24, border: '1px solid #eee', borderRadius: 8 }}>
        <div style={{ marginBottom: 12, fontWeight: 700 }}><Link to="/">Cars24 Auctions</Link></div>
        <Outlet />
      </div>
    </div>
  );
}


