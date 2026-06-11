import { Navigate, Outlet } from 'react-router-dom';
import { LoadingScreen } from '../components/LoadingScreen';
import { useAuth } from '../contexts/AuthContext';

export function ProtectedRoute({ allowedRoles }) {
  const { loading, user, profile } = useAuth();

  if (loading) return <LoadingScreen />;
  if (!user) return <Navigate to="/login" replace />;
  if (!profile?.aktif) return <Navigate to="/login" replace />;
  if (allowedRoles?.length && !allowedRoles.includes(profile.role)) {
    const target = profile.role === 'admin' ? '/admin' : '/karyawan';
    return <Navigate to={target} replace />;
  }

  return <Outlet />;
}
