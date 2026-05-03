import { Navigate } from 'react-router-dom';
import { useAuth } from '../state/auth';
import AuctionsPage from './AuctionsPage';

export default function RootRoute() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/auth/sign-in" replace />;
  return <AuctionsPage />;
}


