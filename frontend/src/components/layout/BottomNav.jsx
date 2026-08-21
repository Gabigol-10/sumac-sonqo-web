import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Calendar, ClipboardList, MessageSquare, User } from 'lucide-react';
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
  { to: '/admin/participantes', icon: <User size={22} />,            label: 'Usuarios'   },
  { to: '/admin/comunidad',     icon: <MessageSquare size={22} />,   label: 'Comunidad'  },
  { to: '/perfil',              icon: <User size={22} />,            label: 'Perfil'     },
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
          {icon}
          <span>{label}</span>
        </NavLink>
      ))}
    </nav>
  );
}
