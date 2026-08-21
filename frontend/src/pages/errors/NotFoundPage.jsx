import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="error-page">
      <div className="error-code">404</div>
      <h1 className="error-title">Página no encontrada</h1>
      <p className="error-message">
        La página que buscas no existe o fue movida.
        Vuelve al inicio para seguir navegando.
      </p>
      <Link to="/dashboard" className="btn btn-primary">
        Ir al inicio
      </Link>
    </div>
  );
}
