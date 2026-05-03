import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../state/auth';

export default function SignUpPage() {
  const [name, setName] = useState('New User');
  const [email, setEmail] = useState('new.user@example.com');
  const [phone, setPhone] = useState('+91-7777777777');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const { signup } = useAuth();
  const navigate = useNavigate();

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true); setError(null);
    try { await signup(name, email, phone); navigate('/'); } catch (e: any) { setError(e.message); } finally { setLoading(false); }
  };

  return (
    <div style={{ padding: 24 }}>
      <h1>Sign Up</h1>
      <form onSubmit={onSubmit} style={{ display: 'grid', gap: 8, maxWidth: 420 }}>
        <input value={name} onChange={e => setName(e.target.value)} placeholder="Name" required />
        <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="Email" required />
        <input value={phone} onChange={e => setPhone(e.target.value)} placeholder="Phone" required />
        <button disabled={loading}>{loading ? 'Creating…' : 'Create Account'}</button>
        {error && <div style={{ color: 'crimson' }}>{error}</div>}
      </form>
      <div style={{ marginTop: 8 }}>Have an account? <Link to="/auth/sign-in">Sign In</Link></div>
    </div>
  );
}


