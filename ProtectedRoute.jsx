import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
export default function ProtectedRoute({ children }) {
  const { user, ready } = useAuth();
  if (!ready) return <p className="loading">Loading MediMate…</p>;
  return user ? children : <Navigate to="/login" replace />;
}
