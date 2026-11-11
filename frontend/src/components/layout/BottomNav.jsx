import { NavLink } from 'react-router-dom';
import { motion } from 'motion/react';
import { LayoutDashboard, Calendar, ClipboardList, MessageSquare, User, BookOpen } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const participantItems = [
  { to: '/dashboard',   icon: <LayoutDashboard size={22} />, label: 'Inicio'      },
  { to: '/encuentros',  icon: <Calendar size={22} />,        label: 'Encuentros'  },
  { to: '/actividades', icon: <ClipboardList size={22} />,   label: 'Actividades' },
  { to: '/comunidad',   icon: <MessageSquare size={22} />,   label: 'Comunidad'   },
  { to: '/perfil',      icon: <User size={22} />,            label: 'Perfil'      },
];

const adminItems = [
  { to: '/dashboard',           icon: <LayoutDashboard size={22} />, label: 'Dashboard'  },
  { to: '/admin/encuentros',    icon: <Calendar size={22} />,        label: 'Encuentros' },
  { to: '/admin/usuarios',      icon: <User size={22} />,            label: 'Usuarios'   },
  { to: '/admin/comunidad',     icon: <MessageSquare size={22} />,   label: 'Comunidad'  },
  { to: '/perfil',              icon: <BookOpen size={22} />,        label: 'Perfil'     },
];

export default function BottomNav() {
  const { isAdmin } = useAuth();
  const items = isAdmin ? adminItems : participantItems;

  return (
    <nav className="bottom-nav" aria-label="Navegación principal">
      {items.map(({ to, icon, label }) => (
        <NavLink
          key={to}
          to={to}
          className={({ isActive }) =>
            `bottom-nav-item${isActive ? ' active' : ''}`
          }
        >
          {({ isActive }) => (
            <>
              <motion.span
                className="bottom-nav-indicator"
                layout
                animate={isActive ? { scale: 1, opacity: 1 } : { scale: 0, opacity: 0 }}
                transition={{ duration: 0.25, ease: 'easeOut' }}
                style={{ display: 'block' }}
              />
              <motion.span
                animate={isActive ? { y: -2, scale: 1.08 } : { y: 0, scale: 1 }}
                transition={{ duration: 0.25, ease: 'easeOut' }}
                style={{ display: 'flex' }}
              >
                {icon}
              </motion.span>
              <span>{label}</span>
            </>
          )}
        </NavLink>
      ))}
    </nav>
  );
}
