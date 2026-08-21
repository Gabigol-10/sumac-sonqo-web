import { Link } from 'react-router-dom';

export default function UnauthorizedPage() {
  return (
    <div className="error-page">
      <div className="error-code">403</div>
      <h1 className="error-title">Acceso Restringido</h1>
      <p className="error-message">
        No tienes permisos para acceder a esta sección.
        Esta área es exclusiva para administradores de Sumac Sonqo.
      </p>
      <Link to="/dashboard" className="btn btn-primary">
        Volver al inicio
      </Link>
    </div>
  );
}
