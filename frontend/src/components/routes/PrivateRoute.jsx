import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

/**
 * PrivateRoute — Protege rutas que requieren sesión activa.
 *
 * Espera a que loading termine antes de decidir si redirige,
 * evitando el parpadeo (flash) hacia /login para usuarios con sesión válida.
 */
export default function PrivateRoute({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="loading-screen">
        <span className="loading-screen-heart">❤️</span>
        <p className="loading-screen-text">Verificando sesión...</p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
}
