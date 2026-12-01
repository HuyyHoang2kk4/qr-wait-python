import { Navigate, Outlet } from 'react-router-dom';
import { useAuth, UserRole } from './AuthContext';

export function ProtectedRoute({ allowedRoles }: { allowedRoles: UserRole[] }) {
  const { user } = useAuth();
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  if (!allowedRoles.includes(user.role)) {
    const fallback = user.role === 'STAFF' ? '/staff/panel' : '/dashboard';
    return <Navigate to={fallback} replace />;
  }
  return <Outlet />;
}
