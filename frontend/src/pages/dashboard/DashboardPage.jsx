import { useAuth } from '../../context/AuthContext';
import { useState, useEffect } from 'react';
import { Calendar, ClipboardList, BarChart2, Bell, CheckCircle, Clock, AlertCircle } from 'lucide-react';
import RoleBadge from '../../components/common/RoleBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { getEncounters } from '../../api/encounters';
import { getMyActivities } from '../../api/activities';
import { getActiveSurveys } from '../../api/surveys';
import { getPinnedPosts } from '../../api/posts';

export default function DashboardPage() {
  const { user, isAdmin } = useAuth();
  
  const [loading, setLoading] = useState(true);
  const [nextEncounter, setNextEncounter] = useState(null);
  const [activities, setActivities] = useState([]);
  const [surveys, setSurveys] = useState([]);
  const [announcements, setAnnouncements] = useState([]);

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
      
      // Cargar encuentros y obtener el próximo
      const encountersData = await getEncounters();
      const upcoming = encountersData
        .filter(e => new Date(e.date) >= new Date())
        .sort((a, b) => new Date(a.date) - new Date(b.date))[0];
      setNextEncounter(upcoming);

      // Cargar mis actividades (solo para participantes)
      if (!isAdmin) {
        const activitiesData = await getMyActivities();
        setActivities(activitiesData);
      }

      // Cargar encuestas activas
      const surveysData = await getActiveSurveys();
      setSurveys(surveysData);

      // Cargar avisos (posts destacados)
      const pinnedData = await getPinnedPosts();
      setAnnouncements(pinnedData.slice(0, 3)); // Últimos 3 avisos
      
    } catch (error) {
      console.error('Error cargando dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <>
      {/* Encabezado personalizado */}
      <div className="page-header">
        <h1 className="page-title">
          {greeting}, {user?.first_name} ❤️
        </h1>
        <p className="page-subtitle">
          {isAdmin
            ? 'Panel de administración — Sumac Sonqo'
            : 'Bienvenido a tu espacio en la comunidad'}
        </p>
      </div>

      {/* Badge de rol */}
      <div style={{ marginBottom: 'var(--space-6)' }}>
        <RoleBadge role={user?.role} />
      </div>

      {/* Próximo Encuentro */}
      {nextEncounter && (
        <div className="card" style={{ marginBottom: 'var(--space-6)', background: 'linear-gradient(135deg, var(--color-primary), var(--color-primary-dark))', color: 'white', border: 'none' }}>
          <div className="card-body">
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', marginBottom: 'var(--space-3)' }}>
              <Calendar size={24} />
              <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: 'var(--text-xl)', fontWeight: 700, margin: 0 }}>
                Próximo Encuentro
              </h3>
            </div>
            <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: 'var(--text-2xl)', fontWeight: 800, marginBottom: 'var(--space-2)' }}>
              {nextEncounter.title}
            </h2>
            <p style={{ opacity: 0.9, marginBottom: 'var(--space-3)' }}>{nextEncounter.theme}</p>
            <div style={{ display: 'flex', gap: 'var(--space-4)', flexWrap: 'wrap', fontSize: 'var(--text-sm)' }}>
              <span>📅 {new Date(nextEncounter.date).toLocaleDateString('es-ES', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
              <span>🕐 {nextEncounter.time}</span>
              <span>📍 {nextEncounter.location}</span>
            </div>
          </div>
        </div>
      )}

      {/* Resumen de Actividades (solo participantes) */}
      {!isAdmin && (
        <div className="stat-grid" style={{ marginBottom: 'var(--space-6)' }}>
          <div className="stat-card">
            <div className="stat-number">{activities.filter(a => a.status === 'PENDING').length}</div>
            <div className="stat-label">Pendientes</div>
            <Clock size={20} style={{ color: 'var(--color-warning)', margin: '0 auto var(--space-2)' }} />
          </div>
          <div className="stat-card">
            <div className="stat-number">{activities.filter(a => a.status === 'IN_PROGRESS').length}</div>
            <div className="stat-label">En Progreso</div>
            <AlertCircle size={20} style={{ color: 'var(--color-info)', margin: '0 auto var(--space-2)' }} />
          </div>
          <div className="stat-card">
            <div className="stat-number">{activities.filter(a => a.status === 'COMPLETED').length}</div>
            <div className="stat-label">Completadas</div>
            <CheckCircle size={20} style={{ color: 'var(--color-success)', margin: '0 auto var(--space-2)' }} />
          </div>
        </div>
      )}

      {/* Encuestas Pendientes */}
      {surveys.length > 0 && (
        <div className="card" style={{ marginBottom: 'var(--space-6)' }}>
          <div className="card-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
              <BarChart2 size={20} style={{ color: 'var(--color-primary)' }} />
              <h3 style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 'var(--text-lg)', margin: 0 }}>
                Encuestas Activas
              </h3>
            </div>
          </div>
          <div className="card-body">
            <p style={{ color: 'var(--color-text-muted)', marginBottom: 'var(--space-4)' }}>
              Tienes {surveys.length} {surveys.length === 1 ? 'encuesta pendiente' : 'encuestas pendientes'} de responder
            </p>
            <a href="/encuestas" className="btn btn-secondary">Ver Encuestas</a>
          </div>
        </div>
      )}

      {/* Avisos */}
      {announcements.length > 0 && (
        <div className="card" style={{ marginBottom: 'var(--space-6)' }}>
          <div className="card-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
              <Bell size={20} style={{ color: 'var(--color-accent)' }} />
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
        </div>
      )}

      {/* Panel informativo */}
      <div className="card">
        <div className="card-header">
          <h2 style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 'var(--text-lg)' }}>
            {isAdmin ? '📋 Panel Administrativo' : '🏠 Funcionalidades Disponibles'}
          </h2>
        </div>
        <div className="card-body">
          <p style={{ color: 'var(--color-text-muted)', lineHeight: 1.7 }}>
            {isAdmin
              ? 'Accede a la gestión completa desde el menú lateral. Puedes administrar encuentros, actividades, participantes y más.'
              : 'Explora el menú para ver encuentros, gestionar tus actividades, escribir reflexiones, responder encuestas y participar en la comunidad.'}
          </p>
          <div className="alert alert-info" style={{ marginTop: 'var(--space-4)' }}>
            <span>✨ Fase 5 activada: Dashboard con datos reales funcionando</span>
          </div>
        </div>
      </div>
    </>
  );
}
