import { LogOut, Moon, Sun } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../hooks/useTheme';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import RoleBadge from '../common/RoleBadge';
import { useRef, useEffect } from 'react';
import { rotate, pulse } from '../../utils/gsap';

function getInitials(user) {
  if (!user) return '?';
  return `${user.first_name?.[0] ?? ''}${user.last_name?.[0] ?? ''}`.toUpperCase();
}

export default function Navbar() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const prefersReducedMotion = useReducedMotion();

  const themeButtonRef = useRef(null);
  const heartRef = useRef(null);
  const avatarRef = useRef(null);

  const handleThemeToggle = () => {
    if (!prefersReducedMotion && themeButtonRef.current) {
      rotate(themeButtonRef.current, { 
        degrees: theme === 'light' ? 180 : -180,
        duration: 0.4,
        ease: 'back.out(1.5)'
      });
    }
    toggleTheme();
  };

  const handleAvatarClick = () => {
    if (!prefersReducedMotion && avatarRef.current) {
      pulse(avatarRef.current, { scale: 1.1, duration: 0.2 });
    }
    navigate('/perfil');
  };

  // Hover en heart logo
  useEffect(() => {
    if (!heartRef.current || prefersReducedMotion) return;

    const heart = heartRef.current;

    const handleMouseEnter = () => {
      pulse(heart, { scale: 1.15, duration: 0.3, repeat: 0 });
    };

    heart.addEventListener('mouseenter', handleMouseEnter);
    return () => heart.removeEventListener('mouseenter', handleMouseEnter);
  }, [prefersReducedMotion]);

  return (
    <nav className="navbar">
      {/* Logo / Marca */}
      <div className="navbar-brand">
        <span className="navbar-heart" ref={heartRef}>❤️</span>
        Sumac Sonqo
      </div>

      {/* Acciones del usuario */}
      {user && (
        <div className="navbar-user">
          {/* Toggle tema - alterna entre Claro y Oscuro */}
          <button
            className="btn btn-ghost btn-sm"
            onClick={handleThemeToggle}
            title={theme === 'light' ? 'Cambiar a modo oscuro' : 'Cambiar a modo claro'}
            aria-label={theme === 'light' ? 'Activar modo oscuro' : 'Activar modo claro'}
            ref={themeButtonRef}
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
            onClick={handleAvatarClick}
            title="Ver perfil"
            aria-label="Ir a mi perfil"
            ref={avatarRef}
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
