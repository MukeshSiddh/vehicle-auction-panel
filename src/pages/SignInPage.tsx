import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../state/auth';

export default function SignInPage() {
  const [email, setEmail] = useState('mukesh@cars24.example');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true); setError(null);
    try { await login(email); navigate('/'); } catch (e: any) { setError(e.message); } finally { setLoading(false); }
  };

  return (
    <div style={{ padding: 24 }}>
      <h1>Sign In</h1>
      <form onSubmit={onSubmit} style={{ display: 'grid', gap: 8, maxWidth: 360 }}>
        <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="Email" required />
        <button disabled={loading}>{loading ? 'Signing in…' : 'Sign In'}</button>
        {error && <div style={{ color: 'crimson' }}>{error}</div>}
      </form>
      <div style={{ marginTop: 8 }}>No account? <Link to="/auth/sign-up">Sign Up</Link></div>
    </div>
  );
}


