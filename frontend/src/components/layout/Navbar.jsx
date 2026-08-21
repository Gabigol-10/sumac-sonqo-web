import { LogOut, Moon, Sun } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../hooks/useTheme';
import RoleBadge from '../common/RoleBadge';

function getInitials(user) {
  if (!user) return '?';
  return `${user.first_name?.[0] ?? ''}${user.last_name?.[0] ?? ''}`.toUpperCase();
}

export default function Navbar() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  return (
    <nav className="navbar">
      {/* Logo / Marca */}
      <div className="navbar-brand">
        <span className="navbar-heart">❤️</span>
        Sumac Sonqo
      </div>

      {/* Acciones del usuario */}
      {user && (
        <div className="navbar-user">
          {/* Toggle tema - alterna entre Claro y Oscuro */}
          <button
            className="btn btn-ghost btn-sm"
            onClick={toggleTheme}
            title={theme === 'light' ? 'Cambiar a modo oscuro' : 'Cambiar a modo claro'}
            aria-label={theme === 'light' ? 'Activar modo oscuro' : 'Activar modo claro'}
          >
            {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
          </button>

          {/* Nombre + badge de rol — oculto en mobile muy pequeño */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '2px' }}>
            <span style={{ fontSize: 'var(--text-sm)', fontWeight: 600, fontFamily: 'var(--font-heading)' }}>
              {user.first_name} {user.last_name}
            </span>
            <RoleBadge role={user.role} />
          </div>

          {/* Avatar */}
          <button
            className="user-avatar"
            onClick={() => navigate('/perfil')}
            title="Ver perfil"
            aria-label="Ir a mi perfil"
          >
            {getInitials(user)}
          </button>

          {/* Logout */}
          <button
            className="btn btn-ghost btn-sm"
            onClick={logout}
            title="Cerrar sesión"
            aria-label="Cerrar sesión"
          >
            <LogOut size={18} />
          </button>
        </div>
      )}
    </nav>
  );
}
