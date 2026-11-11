import { LogOut, Moon, Sun } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../hooks/useTheme';
import RoleBadge from '../common/RoleBadge';
import AndeanHeart from '../common/AndeanHeart';

function getInitials(user) {
  if (!user) return '?';
  return `${user.first_name?.[0] ?? ''}${user.last_name?.[0] ?? ''}`.toUpperCase();
}

export default function Navbar() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const prefersReducedMotion = useReducedMotion();

  const handleAvatarClick = () => {
    navigate('/perfil');
  };

  return (
    <nav className="navbar">
      {/* Logo / Marca */}
      <div className="navbar-brand">
        <motion.span
          className="navbar-heart"
          whileHover={prefersReducedMotion ? undefined : { scale: 1.15 }}
          whileTap={prefersReducedMotion ? undefined : { scale: 0.95 }}
          style={{ display: 'flex' }}
        >
          <AndeanHeart size={30} variant="solid" animated />
        </motion.span>
        Sumac Sonqo
      </div>

      {/* Acciones del usuario */}
      {user && (
        <div className="navbar-user">
          {/* Toggle tema - alterna entre Claro y Oscuro */}
          <motion.button
            className="btn btn-ghost btn-sm"
            onClick={toggleTheme}
            title={theme === 'light' ? 'Cambiar a modo oscuro' : 'Cambiar a modo claro'}
            aria-label={theme === 'light' ? 'Activar modo oscuro' : 'Activar modo claro'}
            whileTap={prefersReducedMotion ? undefined : { scale: 0.9 }}
          >
            <motion.span
              animate={{ rotate: theme === 'light' ? 0 : 180 }}
              transition={{ duration: 0.35, ease: 'easeOut' }}
              style={{ display: 'flex' }}
            >
              {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
            </motion.span>
          </motion.button>

          {/* Nombre + badge de rol — oculto en mobile muy pequeño */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '2px' }} className="navbar-user-info">
            <span style={{ fontSize: 'var(--text-sm)', fontWeight: 600, fontFamily: 'var(--font-heading)' }}>
              {user.first_name} {user.last_name}
            </span>
            <RoleBadge role={user.role} />
          </div>

          {/* Avatar */}
          <motion.button
            className="user-avatar"
            onClick={handleAvatarClick}
            title="Ver perfil"
            aria-label="Ir a mi perfil"
            whileHover={prefersReducedMotion ? undefined : { scale: 1.08 }}
            whileTap={prefersReducedMotion ? undefined : { scale: 0.94 }}
          >
            {getInitials(user)}
          </motion.button>

          {/* Logout */}
          <motion.button
            className="btn btn-ghost btn-sm"
            onClick={logout}
            title="Cerrar sesión"
            aria-label="Cerrar sesión"
            whileTap={prefersReducedMotion ? undefined : { scale: 0.9 }}
          >
            <LogOut size={18} />
          </motion.button>
        </div>
      )}
    </nav>
  );
}
