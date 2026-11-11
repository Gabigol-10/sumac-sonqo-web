import { useState, useEffect } from 'react';
import { Clock, AlertCircle, CheckCircle, Calendar, Sparkles } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { SkeletonList, SkeletonCard } from '../../components/common/Skeleton';
import EmptyState from '../../components/common/EmptyState';
import FeedbackBurst from '../../components/common/FeedbackBurst';
import { getMyActivities, updateActivityStatus } from '../../api/activities';

export default function MyActivitiesPage() {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL'); // ALL, PENDING, IN_PROGRESS, COMPLETED
  const [updating, setUpdating] = useState(null);
  const [burst, setBurst] = useState(false);
  const [error, setError] = useState(null);

  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    loadActivities();
  }, []);

  const loadActivities = async () => {
    try {
      const data = await getMyActivities();
      setActivities(data);
    } catch (error) {
      console.error('Error cargando actividades:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (activityId, newStatus) => {
    try {
      setUpdating(activityId);
      await updateActivityStatus(activityId, newStatus);
      if (newStatus === 'COMPLETED') {
        setBurst(true);
        setTimeout(() => setBurst(false), 1600);
      }
      await loadActivities(); // Recargar actividades
    } catch (error) {
      console.error('Error actualizando actividad:', error);
      setError(error.response?.data?.detail || 'Error actualizando la actividad');
      setTimeout(() => setError(null), 3000);
    } finally {
      setUpdating(null);
    }
  };

  const filteredActivities = filter === 'ALL'
    ? activities
    : activities.filter(a => a.status === filter);

  const getStatusColor = (status) => {
    switch (status) {
      case 'PENDING': return 'var(--color-warning)';
      case 'IN_PROGRESS': return 'var(--color-info)';
      case 'COMPLETED': return 'var(--color-success)';
      default: return 'var(--color-text-muted)';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'PENDING': return <Clock size={18} aria-hidden="true" />;
      case 'IN_PROGRESS': return <AlertCircle size={18} aria-hidden="true" />;
      case 'COMPLETED': return <CheckCircle size={18} aria-hidden="true" />;
      default: return null;
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'PENDING': return 'Pendiente';
      case 'IN_PROGRESS': return 'En Progreso';
      case 'COMPLETED': return 'Completada';
      default: return status;
    }
  };

  if (loading) {
    return (
      <>
        <div className="page-header">
          <h1 className="page-title">📝 Mis Actividades</h1>
          <p className="page-subtitle">Gestiona las actividades que te han sido asignadas</p>
        </div>
        <div style={{ marginBottom: 'var(--space-6)' }}>
          <SkeletonCard lines={2} />
        </div>
        <SkeletonList rows={3} compact />
      </>
    );
  }

  const filters = [
    { key: 'ALL', label: 'Todas', count: activities.length },
    { key: 'PENDING', label: 'Pendientes', count: activities.filter(a => a.status === 'PENDING').length },
    { key: 'IN_PROGRESS', label: 'En Progreso', count: activities.filter(a => a.status === 'IN_PROGRESS').length },
    { key: 'COMPLETED', label: 'Completadas', count: activities.filter(a => a.status === 'COMPLETED').length },
  ];

  return (
    <>
      <div className="page-header">
        <h1 className="page-title">📝 Mis Actividades</h1>
        <p className="page-subtitle">Gestiona las actividades que te han sido asignadas</p>
      </div>

      <FeedbackBurst show={burst} message="¡Actividad completada!" />

      {error && (
        <motion.div
          className="alert alert-error"
          style={{ marginBottom: 'var(--space-4)' }}
          initial={prefersReducedMotion ? false : { opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          role="alert"
        >
          <AlertCircle size={18} />
          <span>{error}</span>
        </motion.div>
      )}

      {/* Resumen */}
      <div className="stat-grid" style={{ marginBottom: 'var(--space-6)' }}>
        <motion.div
          className="stat-card"
          initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, delay: 0, ease: 'easeOut' }}
        >
          <div className="stat-number">{activities.filter(a => a.status === 'PENDING').length}</div>
          <div className="stat-label">Pendientes</div>
        </motion.div>
        <motion.div
          className="stat-card"
          initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, delay: 0.07, ease: 'easeOut' }}
        >
          <div className="stat-number">{activities.filter(a => a.status === 'IN_PROGRESS').length}</div>
          <div className="stat-label">En Progreso</div>
        </motion.div>
        <motion.div
          className="stat-card"
          initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, delay: 0.14, ease: 'easeOut' }}
        >
          <div className="stat-number">{activities.filter(a => a.status === 'COMPLETED').length}</div>
          <div className="stat-label">Completadas</div>
        </motion.div>
      </div>

      {/* Filtros */}
      <div style={{ marginBottom: 'var(--space-6)', display: 'flex', gap: 'var(--space-2)', flexWrap: 'wrap' }} role="group" aria-label="Filtrar actividades por estado">
        {filters.map(f => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={`btn ${filter === f.key ? 'btn-primary' : 'btn-secondary'}`}
            style={{ fontSize: 'var(--text-sm)' }}
            aria-pressed={filter === f.key}
          >
            {f.label} ({f.count})
          </button>
        ))}
      </div>

      {/* Lista de actividades */}
      {filteredActivities.length === 0 ? (
        activities.length === 0 ? (
          <EmptyState
            title="No tienes actividades asignadas"
            message="Cuando el coordinador te asigne una actividad del grupo, la verás aquí para gestionarla."
          />
        ) : (
          <EmptyState
            title={`No tienes actividades "${getStatusText(filter).toLowerCase()}"`}
            message="Prueba con otro filtro para ver el resto de tus actividades."
          />
        )
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          {filteredActivities.map((activity, i) => (
            <motion.div
              key={`${filter}-${activity.id}`}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: Math.min(i * 0.06, 0.3), ease: 'easeOut' }}
            >
              <div className="card">
                <div className="card-body">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 'var(--space-4)', marginBottom: 'var(--space-3)' }}>
                    <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: 'var(--text-lg)', fontWeight: 700, flex: 1 }}>
                      {activity.title}
                    </h3>
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 'var(--space-1)',
                      padding: '4px var(--space-3)',
                      borderRadius: 'var(--radius-full)',
                      background: `${getStatusColor(activity.status)}20`,
                      color: getStatusColor(activity.status),
                      fontSize: 'var(--text-xs)',
                      fontWeight: 700,
                      whiteSpace: 'nowrap'
                    }}>
                      {getStatusIcon(activity.status)}
                      {getStatusText(activity.status)}
                    </div>
                  </div>

                  {activity.description && (
                    <p style={{ color: 'var(--color-text-muted)', marginBottom: 'var(--space-3)', lineHeight: 1.6 }}>
                      {activity.description}
                    </p>
                  )}

                  <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', marginBottom: 'var(--space-4)', fontSize: 'var(--text-sm)', color: 'var(--color-text-muted)' }}>
                    <Calendar size={14} aria-hidden="true" />
                    <span>Fecha límite: {new Date(activity.due_date).toLocaleDateString('es-ES', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
                  </div>

                  {/* Botones de cambio de estado */}
                  <div style={{ display: 'flex', gap: 'var(--space-2)', flexWrap: 'wrap' }}>
                    {activity.status === 'PENDING' && (
                      <motion.button
                        onClick={() => handleStatusChange(activity.id, 'IN_PROGRESS')}
                        disabled={updating === activity.id}
                        className="btn btn-primary"
                        style={{ fontSize: 'var(--text-sm)' }}
                        whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
                      >
                        {updating === activity.id ? <><div className="spinner spinner-sm" /> Actualizando...</> : <><Sparkles size={14} /> Comenzar</>}
                      </motion.button>
                    )}
                    {activity.status === 'IN_PROGRESS' && (
                      <>
                        <motion.button
                          onClick={() => handleStatusChange(activity.id, 'COMPLETED')}
                          disabled={updating === activity.id}
                          className="btn btn-primary"
                          style={{ fontSize: 'var(--text-sm)' }}
                          whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
                        >
                          {updating === activity.id ? <><div className="spinner spinner-sm" /> Actualizando...</> : <><CheckCircle size={14} /> Marcar como Completada</>}
                        </motion.button>
                        <button
                          onClick={() => handleStatusChange(activity.id, 'PENDING')}
                          disabled={updating === activity.id}
                          className="btn btn-secondary"
                          style={{ fontSize: 'var(--text-sm)' }}
                        >
                          Volver a Pendiente
                        </button>
                      </>
                    )}
                    {activity.status === 'COMPLETED' && (
                      <button
                        onClick={() => handleStatusChange(activity.id, 'IN_PROGRESS')}
                        disabled={updating === activity.id}
                        className="btn btn-secondary"
                        style={{ fontSize: 'var(--text-sm)' }}
                      >
                        {updating === activity.id ? <><div className="spinner spinner-sm" /> Actualizando...</> : 'Reabrir'}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </>
  );
}
