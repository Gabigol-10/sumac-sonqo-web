import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard, Calendar, ClipboardList, CheckSquare,
  BookOpen, BarChart2, Users, MessageSquare, Bell, User, Settings
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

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
  { to: '/dashboard',          icon: <LayoutDashboard size={18} />, label: 'Dashboard'     },
  { to: '/admin/encuentros',   icon: <Calendar size={18} />,        label: 'Encuentros'    },
  { to: '/admin/actividades',  icon: <ClipboardList size={18} />,   label: 'Actividades'   },
  { to: '/admin/participantes',icon: <Users size={18} />,           label: 'Participantes' },
  { to: '/admin/asistencia',   icon: <CheckSquare size={18} />,     label: 'Asistencia'    },
  { to: '/admin/encuestas',    icon: <BarChart2 size={18} />,       label: 'Encuestas'     },
  { to: '/admin/reflexiones',  icon: <BookOpen size={18} />,        label: 'Reflexiones'   },
  { to: '/admin/comunidad',    icon: <MessageSquare size={18} />,   label: 'Comunidad'     },
  { to: '/admin/avisos',       icon: <Bell size={18} />,            label: 'Avisos'        },
  { to: '/perfil',             icon: <User size={18} />,            label: 'Perfil'        },
];

export default function Sidebar() {
  const { isAdmin } = useAuth();
  const links = isAdmin ? adminLinks : participantLinks;
  const sectionLabel = isAdmin ? 'Panel Administrativo' : 'Mi espacio';

  return (
    <aside className="sidebar">
      <p className="sidebar-section-label">{sectionLabel}</p>
      <nav>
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
