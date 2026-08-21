import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

/**
 * AdminRoute — Protege rutas exclusivas de administradores.
 *
 * 1. Espera loading para evitar parpadeo.
 * 2. Si no hay sesión → /login
 * 3. Si hay sesión pero el rol no es ADMIN → /unauthorized
 */
export default function AdminRoute({ children }) {
  const { user, loading, isAdmin } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="loading-screen">
        <span className="loading-screen-heart">❤️</span>
        <p className="loading-screen-text">Verificando permisos...</p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (!isAdmin) {
    return <Navigate to="/unauthorized" replace />;
  }

  return children;
}
