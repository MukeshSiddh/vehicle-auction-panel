import { Link, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../state/auth';

export default function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const onLogout = () => { logout(); navigate('/auth/sign-in', { replace: true }); };

  return (
    <div style={{ fontFamily: 'system-ui, sans-serif' }}>
      <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', borderBottom: '1px solid #eee' }}>
        <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
          <Link to="/" style={{ fontWeight: 700, textDecoration: 'none', color: '#111' }}>Cars24 Auctions</Link>
          <nav style={{ display: 'flex', gap: 12 }}>
            <Link to="/" >Home</Link>
            <Link to="/auctions" >Active Auctions</Link>
            <Link to="/sell/new" >Start Auction</Link>
            <Link to="/my/auctions" >My Auctions</Link>
            <Link to="/my/bids" >My Bids</Link>
          </nav>
        </div>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <span style={{ color: '#555' }}>{user?.name}</span>
          <button onClick={onLogout}>Logout</button>
        </div>
      </header>
      <main>
        <Outlet />
      </main>
    </div>
  );
}


