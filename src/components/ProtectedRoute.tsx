import { Navigate } from 'react-router-dom';
import { useAuth } from '../state/auth';

export default function ProtectedRoute({ children }: { children: JSX.Element }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/auth/sign-in" replace />;
  return children;
}


