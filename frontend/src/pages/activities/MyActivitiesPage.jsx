import { useState, useEffect } from 'react';
import { ClipboardList, Clock, AlertCircle, CheckCircle, Calendar } from 'lucide-react';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { getMyActivities, updateActivityStatus } from '../../api/activities';

export default function MyActivitiesPage() {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL'); // ALL, PENDING, IN_PROGRESS, COMPLETED
  const [updating, setUpdating] = useState(null);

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
      await loadActivities(); // Recargar actividades
    } catch (error) {
      console.error('Error actualizando actividad:', error);
      alert(error.response?.data?.detail || 'Error actualizando la actividad');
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
      case 'PENDING': return <Clock size={18} />;
      case 'IN_PROGRESS': return <AlertCircle size={18} />;
      case 'COMPLETED': return <CheckCircle size={18} />;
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
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <>
      <div className="page-header">
        <h1 className="page-title">📝 Mis Actividades</h1>
        <p className="page-subtitle">Gestiona las actividades que te han sido asignadas</p>
      </div>

      {/* Resumen */}
      <div className="stat-grid" style={{ marginBottom: 'var(--space-6)' }}>
        <div className="stat-card">
          <div className="stat-number">{activities.filter(a => a.status === 'PENDING').length}</div>
          <div className="stat-label">Pendientes</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">{activities.filter(a => a.status === 'IN_PROGRESS').length}</div>
          <div className="stat-label">En Progreso</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">{activities.filter(a => a.status === 'COMPLETED').length}</div>
          <div className="stat-label">Completadas</div>
        </div>
      </div>

      {/* Filtros */}
      <div style={{ marginBottom: 'var(--space-6)', display: 'flex', gap: 'var(--space-2)', flexWrap: 'wrap' }}>
        <button
          onClick={() => setFilter('ALL')}
          className={`btn ${filter === 'ALL' ? 'btn-primary' : 'btn-secondary'}`}
          style={{ fontSize: 'var(--text-sm)' }}
        >
          Todas ({activities.length})
        </button>
        <button
          onClick={() => setFilter('PENDING')}
          className={`btn ${filter === 'PENDING' ? 'btn-primary' : 'btn-secondary'}`}
          style={{ fontSize: 'var(--text-sm)' }}
        >
          Pendientes ({activities.filter(a => a.status === 'PENDING').length})
        </button>
        <button
          onClick={() => setFilter('IN_PROGRESS')}
          className={`btn ${filter === 'IN_PROGRESS' ? 'btn-primary' : 'btn-secondary'}`}
          style={{ fontSize: 'var(--text-sm)' }}
        >
          En Progreso ({activities.filter(a => a.status === 'IN_PROGRESS').length})
        </button>
        <button
          onClick={() => setFilter('COMPLETED')}
          className={`btn ${filter === 'COMPLETED' ? 'btn-primary' : 'btn-secondary'}`}
          style={{ fontSize: 'var(--text-sm)' }}
        >
          Completadas ({activities.filter(a => a.status === 'COMPLETED').length})
        </button>
      </div>

      {/* Lista de actividades */}
      {filteredActivities.length === 0 ? (
        <div className="card">
          <div className="card-body" style={{ textAlign: 'center', padding: 'var(--space-12)' }}>
            <ClipboardList size={48} style={{ color: 'var(--color-text-light)', margin: '0 auto var(--space-4)' }} />
            <p style={{ color: 'var(--color-text-muted)' }}>
              {filter === 'ALL' 
                ? 'No tienes actividades asignadas' 
                : `No tienes actividades con estado "${getStatusText(filter)}"`}
            </p>
          </div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          {filteredActivities.map(activity => (
            <div key={activity.id} className="card">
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
                  <Calendar size={14} />
                  <span>Fecha límite: {new Date(activity.due_date).toLocaleDateString('es-ES', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
                </div>

                {/* Botones de cambio de estado */}
                <div style={{ display: 'flex', gap: 'var(--space-2)', flexWrap: 'wrap' }}>
                  {activity.status === 'PENDING' && (
                    <button
                      onClick={() => handleStatusChange(activity.id, 'IN_PROGRESS')}
                      disabled={updating === activity.id}
                      className="btn btn-primary"
                      style={{ fontSize: 'var(--text-sm)' }}
                    >
                      {updating === activity.id ? <><div className="spinner spinner-sm" /> Actualizando...</> : 'Comenzar'}
                    </button>
                  )}
                  {activity.status === 'IN_PROGRESS' && (
                    <>
                      <button
                        onClick={() => handleStatusChange(activity.id, 'COMPLETED')}
                        disabled={updating === activity.id}
                        className="btn btn-primary"
                        style={{ fontSize: 'var(--text-sm)' }}
                      >
                        {updating === activity.id ? <><div className="spinner spinner-sm" /> Actualizando...</> : <><CheckCircle size={14} /> Marcar como Completada</>}
                      </button>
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
          ))}
        </div>
      )}
    </>
  );
}
