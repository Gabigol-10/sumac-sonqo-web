import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard, Calendar, ClipboardList, CheckSquare,
  BookOpen, BarChart2, Users, MessageSquare, User
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import AndeanHeart from '../common/AndeanHeart';

const participantLinks = [
  { to: '/dashboard',   icon: <LayoutDashboard size={18} />, label: 'Inicio'       },
  { to: '/encuentros',  icon: <Calendar size={18} />,        label: 'Encuentros'   },
  { to: '/actividades', icon: <ClipboardList size={18} />,   label: 'Mis Actividades' },
  { to: '/asistencia',  icon: <CheckSquare size={18} />,     label: 'Asistencia'   },
  { to: '/reflexiones', icon: <BookOpen size={18} />,        label: 'Reflexiones'  },
  { to: '/encuestas',   icon: <BarChart2 size={18} />,       label: 'Encuestas'    },
  { to: '/comunidad',   icon: <MessageSquare size={18} />,   label: 'Comunidad'    },
  { to: '/perfil',      icon: <User size={18} />,            label: 'Perfil'       },
];

const adminLinks = [
  { to: '/admin/dashboard',    icon: <LayoutDashboard size={18} />, label: 'Dashboard'     },
  { to: '/admin/usuarios',     icon: <Users size={18} />,           label: 'Usuarios'      },
  { to: '/admin/encuentros',   icon: <Calendar size={18} />,        label: 'Encuentros'    },
  { to: '/admin/actividades',  icon: <ClipboardList size={18} />,  label: 'Actividades'   },
  { to: '/admin/asistencia',   icon: <CheckSquare size={18} />,     label: 'Asistencia'    },
  { to: '/admin/reflexiones',  icon: <BookOpen size={18} />,        label: 'Reflexiones'   },
  { to: '/admin/encuestas',    icon: <BarChart2 size={18} />,      label: 'Encuestas'     },
  { to: '/admin/comunidad',    icon: <MessageSquare size={18} />,   label: 'Comunidad'     },
  { to: '/perfil',             icon: <User size={18} />,           label: 'Perfil'        },
];

export default function Sidebar() {
  const { isAdmin } = useAuth();
  const links = isAdmin ? adminLinks : participantLinks;
  const sectionLabel = isAdmin ? 'Panel Administrativo' : 'Mi espacio';

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <AndeanHeart size={28} variant="duotone" />
        <span>Sumac Sonqo</span>
      </div>
      <p className="sidebar-section-label">{sectionLabel}</p>
      <nav style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
        {links.map(({ to, icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `sidebar-link${isActive ? ' active' : ''}`
            }
          >
            {icon}
            {label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
