import { useAuth } from '../../context/AuthContext';
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar, ClipboardList, BarChart2, MessageSquare, BookOpen,
  CheckSquare, Bell, CheckCircle, Clock, MapPin, ChevronRight, Loader2
} from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import RoleBadge from '../../components/common/RoleBadge';
import { DashboardSkeleton } from '../../components/common/Skeleton';
import EmptyState from '../../components/common/EmptyState';
import { getEncounters } from '../../api/encounters';
import { getMyActivities } from '../../api/activities';
import { getActiveSurveys } from '../../api/surveys';
import { getPinnedPosts } from '../../api/posts';

/* Variantes de entrada escalonada */
const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08, delayChildren: 0.05 } },
};
const riseItem = {
  hidden: { opacity: 0, y: 18 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.35, ease: 'easeOut' } },
};

const quickActions = [
  { to: '/encuentros',  icon: <Calendar size={20} />,        label: 'Encuentros'  },
  { to: '/actividades', icon: <ClipboardList size={20} />,   label: 'Actividades' },
  { to: '/encuestas',   icon: <BarChart2 size={20} />,       label: 'Encuestas'   },
  { to: '/comunidad',   icon: <MessageSquare size={20} />,   label: 'Comunidad'   },
  { to: '/reflexiones', icon: <BookOpen size={20} />,        label: 'Reflexiones' },
  { to: '/asistencia',  icon: <CheckSquare size={20} />,     label: 'Asistencia'  },
];

function formatCountdown(dateStr, timeStr) {
  const target = new Date(`${dateStr}T${timeStr || '00:00'}`);
  const now = new Date();
  const diff = target - now;
  if (diff <= 0) return null;
  const days = Math.floor(diff / 86400000);
  const hours = Math.floor((diff % 86400000) / 3600000);
  if (days > 0) return `¡En ${days} ${days === 1 ? 'día' : 'días'}!`;
  if (hours > 0) return `¡En ${hours} ${hours === 1 ? 'hora' : 'horas'}!`;
  return '¡Es hoy! ❤️';
}

export default function DashboardPage() {
  const { user, isAdmin } = useAuth();

  const [loading, setLoading] = useState(true);
  const [nextEncounter, setNextEncounter] = useState(null);
  const [activities, setActivities] = useState([]);
  const [surveys, setSurveys] = useState([]);
  const [announcements, setAnnouncements] = useState([]);

  const prefersReducedMotion = useReducedMotion();

  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? 'Buenos días' :
    hour < 19 ? 'Buenas tardes' : 'Buenas noches';

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);

      const encountersData = await getEncounters();
      const upcoming = encountersData
        .filter(e => new Date(e.date) >= new Date())
        .sort((a, b) => new Date(a.date) - new Date(b.date))[0];
      setNextEncounter(upcoming);

      if (!isAdmin) {
        const activitiesData = await getMyActivities();
        setActivities(activitiesData);
      }

      const surveysData = await getActiveSurveys();
      setSurveys(surveysData);

      const pinnedData = await getPinnedPosts();
      setAnnouncements(pinnedData.slice(0, 3));
    } catch (error) {
      console.error('Error cargando dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <DashboardSkeleton />;
  }

  const pendingActivities = activities.filter(a => a.status !== 'COMPLETED');
  const nextActivity = pendingActivities.find(a => a.status === 'IN_PROGRESS') || pendingActivities[0];
  const countdown = nextEncounter ? formatCountdown(nextEncounter.date, nextEncounter.time) : null;

  return (
    <motion.div
      variants={prefersReducedMotion ? undefined : stagger}
      initial="hidden"
      animate="visible"
    >
      {/* Saludo personalizado */}
      <motion.div className="page-header" variants={riseItem}>
        <h1 className="page-title">
          {greeting}, {user?.first_name} <span aria-hidden="true">❤️</span>
        </h1>
        <p className="page-subtitle">
          {isAdmin
            ? 'Panel de administración — Sumac Sonqo'
            : 'Bienvenido a tu espacio en la comunidad'}
        </p>
        <div style={{ marginTop: 'var(--space-3)' }}>
          <RoleBadge role={user?.role} />
        </div>
      </motion.div>

      {/* Próximo Encuentro — Hero */}
      {nextEncounter ? (
        <motion.div className="hero-card" variants={riseItem} style={{ marginBottom: 'var(--space-6)' }}>
          <span className="hero-card-kicker">
            <Calendar size={14} aria-hidden="true" /> Próximo encuentro
            {countdown && ` · ${countdown}`}
          </span>
          <h2 className="hero-card-title">{nextEncounter.title}</h2>
          <p style={{ opacity: 0.9, marginBottom: 'var(--space-4)', fontSize: 'var(--text-sm)' }}>
            {nextEncounter.theme}
          </p>
          <div className="hero-card-meta">
            <span>
              <Calendar size={15} aria-hidden="true" />
              {new Date(nextEncounter.date).toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' })}
            </span>
            <span>
              <Clock size={15} aria-hidden="true" />
              {nextEncounter.time}
            </span>
            <span>
              <MapPin size={15} aria-hidden="true" />
              {nextEncounter.location}
            </span>
          </div>
          <div style={{ marginTop: 'var(--space-6)' }}>
            <Link
              to={`/encuentros/${nextEncounter.id}`}
              className="btn btn-lg"
              style={{ background: 'rgba(255,248,242,0.94)', color: 'var(--color-primary-dark)', boxShadow: 'none' }}
            >
              {nextEncounter.my_attendance === 'CONFIRMED' ? 'Asistencia confirmada' : 'Confirmar asistencia'}
              <ChevronRight size={18} aria-hidden="true" />
            </Link>
          </div>
        </motion.div>
      ) : (
        <motion.div variants={riseItem} style={{ marginBottom: 'var(--space-6)' }}>
          <EmptyState
            title="Aún no hay encuentros programados"
            message="Cuando el equipo publique el próximo encuentro, lo verás aquí destacado con todo el detalle."
          />
        </motion.div>
      )}

      {/* Resumen de Actividades (solo participantes) */}
      {!isAdmin && (
        <motion.div className="stat-grid" variants={riseItem}>
          <div className="stat-card">
            <Clock size={20} style={{ color: 'var(--color-warning)', margin: '0 auto var(--space-2)' }} aria-hidden="true" />
            <div className="stat-number">{activities.filter(a => a.status === 'PENDING').length}</div>
            <div className="stat-label">Pendientes</div>
          </div>
          <div className="stat-card">
            <Loader2 size={20} style={{ color: 'var(--color-info)', margin: '0 auto var(--space-2)' }} aria-hidden="true" />
            <div className="stat-number">{activities.filter(a => a.status === 'IN_PROGRESS').length}</div>
            <div className="stat-label">En Progreso</div>
          </div>
          <div className="stat-card">
            <CheckCircle size={20} style={{ color: 'var(--color-success)', margin: '0 auto var(--space-2)' }} aria-hidden="true" />
            <div className="stat-number">{activities.filter(a => a.status === 'COMPLETED').length}</div>
            <div className="stat-label">Completadas</div>
          </div>
        </motion.div>
      )}

      {/* Accesos rápidos */}
      {!isAdmin && (
        <motion.div className="quick-actions" variants={riseItem}>
          {quickActions.map(({ to, icon, label }) => (
            <Link key={to} to={to} className="quick-action">
              <span className="quick-action-icon">{icon}</span>
              <span className="quick-action-label">{label}</span>
            </Link>
          ))}
        </motion.div>
      )}

      {/* Mi próxima actividad */}
      {!isAdmin && nextActivity && (
        <motion.div className="card" variants={riseItem} style={{ marginBottom: 'var(--space-6)' }}>
          <div className="card-body" style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)' }}>
            <span className="quick-action-icon" style={{ background: 'var(--color-terracota-soft)', color: 'var(--color-terracota)' }}>
              <ClipboardList size={20} aria-hidden="true" />
            </span>
            <div style={{ flex: 1, minWidth: 0 }}>
              <p style={{ fontSize: 'var(--text-xs)', fontWeight: 700, color: 'var(--color-terracota)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 2 }}>
                Tu próxima actividad
              </p>
              <p style={{ fontFamily: 'var(--font-heading)', fontWeight: 600, fontSize: 'var(--text-base)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {nextActivity.title}
              </p>
            </div>
            <Link to="/actividades" className="btn btn-ghost btn-sm" aria-label="Ir a mis actividades">
              <ChevronRight size={18} aria-hidden="true" />
            </Link>
          </div>
        </motion.div>
      )}

      {/* Encuestas Pendientes */}
      {surveys.length > 0 && (
        <motion.div className="card" variants={riseItem} style={{ marginBottom: 'var(--space-6)' }}>
          <div className="card-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
              <BarChart2 size={20} style={{ color: 'var(--color-primary)' }} aria-hidden="true" />
              <h3 style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 'var(--text-lg)', margin: 0 }}>
                Encuestas Activas
              </h3>
            </div>
          </div>
          <div className="card-body">
            <p style={{ color: 'var(--color-text-muted)', marginBottom: 'var(--space-4)' }}>
              Tienes {surveys.length} {surveys.length === 1 ? 'encuesta pendiente' : 'encuestas pendientes'} de responder
            </p>
            <Link to="/encuestas" className="btn btn-secondary">Ver Encuestas</Link>
          </div>
        </motion.div>
      )}

      {/* Avisos */}
      {announcements.length > 0 && (
        <motion.div className="card" variants={riseItem} style={{ marginBottom: 'var(--space-6)' }}>
          <div className="card-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
              <Bell size={20} style={{ color: 'var(--color-accent)' }} aria-hidden="true" />
              <h3 style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 'var(--text-lg)', margin: 0 }}>
                Avisos Importantes
              </h3>
            </div>
          </div>
          <div className="card-body">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
              {announcements.map(announcement => (
                <div key={announcement.id} style={{ padding: 'var(--space-4)', background: 'var(--color-accent-soft)', borderRadius: 'var(--radius-md)', borderLeft: '4px solid var(--color-accent)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', marginBottom: 'var(--space-2)' }}>
                    <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>
                      {announcement.user?.first_name} {announcement.user?.last_name}
                    </span>
                    <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-light)' }}>•</span>
                    <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>
                      {new Date(announcement.created_at).toLocaleDateString('es-ES')}
                    </span>
                  </div>
                  <p style={{ color: 'var(--color-text)', lineHeight: 1.6, margin: 0 }}>{announcement.content}</p>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      )}

      {/* Panel informativo */}
      <motion.div className="card" variants={riseItem}>
        <div className="card-header">
          <h2 style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 'var(--text-lg)' }}>
            {isAdmin ? '📋 Panel Administrativo' : '🏠 Tu comunidad'}
          </h2>
        </div>
        <div className="card-body">
          <p style={{ color: 'var(--color-text-muted)', lineHeight: 1.7 }}>
            {isAdmin
              ? 'Accede a la gestión completa desde el menú lateral. Puedes administrar encuentros, actividades, participantes y más.'
              : 'Explora los accesos rápidos para ver encuentros, gestionar tus actividades, escribir reflexiones, responder encuestas y participar en la comunidad.'}
          </p>
        </div>
      </motion.div>
    </motion.div>
  );
}
