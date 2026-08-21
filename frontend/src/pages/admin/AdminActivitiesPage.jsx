import { useState, useEffect } from 'react';
import { Plus, ClipboardList, Edit, Trash2, Users } from 'lucide-react';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ActivityForm from '../../components/admin/ActivityForm';
import { getActivities } from '../../api/activities';
import { getEncounters } from '../../api/encounters';
import { createActivity, updateActivity, deleteActivity, assignActivity, getAllUsers } from '../../api/admin';

export default function AdminActivitiesPage() {
  const [activities, setActivities] = useState([]);
  const [encounters, setEncounters] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingActivity, setEditingActivity] = useState(null);
  const [filter, setFilter] = useState('ALL'); // ALL, PENDING, IN_PROGRESS, COMPLETED

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [activitiesData, encountersData, usersData] = await Promise.all([
        getActivities(),
        getEncounters(),
        getAllUsers()
      ]);
      setActivities(activitiesData);
      setEncounters(encountersData);
      setUsers(usersData);
    } catch (error) {
      console.error('Error cargando datos:', error);
      alert('Error al cargar los datos');
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    setEditingActivity(null);
    setShowForm(true);
  };

  const handleEdit = (activity) => {
    setEditingActivity(activity);
    setShowForm(true);
  };

  const handleSave = async (formData) => {
    try {
      const { assigned_user_ids, ...activityData } = formData;
      
      if (editingActivity) {
        // Actualizar actividad
        await updateActivity(editingActivity.id, activityData);
        // Actualizar asignaciones
        if (assigned_user_ids) {
          await assignActivity(editingActivity.id, assigned_user_ids);
        }
        alert('Actividad actualizada exitosamente');
      } else {
        // Crear actividad
        const newActivity = await createActivity(activityData);
        // Asignar participantes
        if (assigned_user_ids && assigned_user_ids.length > 0) {
          await assignActivity(newActivity.id, assigned_user_ids);
        }
        alert('Actividad creada exitosamente');
      }
      
      setShowForm(false);
      setEditingActivity(null);
      loadData();
    } catch (error) {
      console.error('Error guardando actividad:', error);
      alert('Error al guardar la actividad');
    }
  };

  const handleDelete = async (activityId) => {
    if (!confirm('¿Eliminar esta actividad? Esta acción no se puede deshacer.')) return;

    try {
      await deleteActivity(activityId);
      alert('Actividad eliminada exitosamente');
      loadData();
    } catch (error) {
      console.error('Error eliminando actividad:', error);
      alert('Error al eliminar la actividad');
    }
  };

  const filteredActivities = activities.filter(act => {
    if (filter === 'ALL') return true;
    return act.status === filter;
  });

  const stats = {
    total: activities.length,
    pending: activities.filter(a => a.status === 'PENDING').length,
    inProgress: activities.filter(a => a.status === 'IN_PROGRESS').length,
    completed: activities.filter(a => a.status === 'COMPLETED').length
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'PENDING': return 'var(--color-text-light)';
      case 'IN_PROGRESS': return 'var(--color-info)';
      case 'COMPLETED': return 'var(--color-success)';
      default: return 'var(--color-text-muted)';
    }
  };

  const getStatusLabel = (status) => {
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
        <div>
          <h1 className="page-title">📋 Gestión de Actividades</h1>
          <p className="page-subtitle">Crea y asigna actividades a los participantes</p>
        </div>
        <button onClick={handleCreate} className="btn btn-primary">
          <Plus size={20} />
          Crear Actividad
        </button>
      </div>

      {/* Estadísticas */}
      <div className="stat-grid" style={{ marginBottom: 'var(--space-6)' }}>
        <div className="stat-card">
          <div className="stat-number">{stats.total}</div>
          <div className="stat-label">Total Actividades</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">{stats.pending}</div>
          <div className="stat-label">Pendientes</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">{stats.inProgress}</div>
          <div className="stat-label">En Progreso</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">{stats.completed}</div>
          <div className="stat-label">Completadas</div>
        </div>
      </div>

      {/* Filtros */}
      <div style={{ display: 'flex', gap: 'var(--space-2)', marginBottom: 'var(--space-4)', flexWrap: 'wrap' }}>
        <button
          onClick={() => setFilter('ALL')}
          className={`btn ${filter === 'ALL' ? 'btn-primary' : 'btn-secondary'}`}
        >
          Todas
        </button>
        <button
          onClick={() => setFilter('PENDING')}
          className={`btn ${filter === 'PENDING' ? 'btn-primary' : 'btn-secondary'}`}
        >
          Pendientes
        </button>
        <button
          onClick={() => setFilter('IN_PROGRESS')}
          className={`btn ${filter === 'IN_PROGRESS' ? 'btn-primary' : 'btn-secondary'}`}
        >
          En Progreso
        </button>
        <button
          onClick={() => setFilter('COMPLETED')}
          className={`btn ${filter === 'COMPLETED' ? 'btn-primary' : 'btn-secondary'}`}
        >
          Completadas
        </button>
      </div>

      {/* Lista */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
        {filteredActivities.length === 0 ? (
          <div className="card">
            <div className="card-body" style={{ textAlign: 'center', padding: 'var(--space-12)' }}>
              <ClipboardList size={48} style={{ color: 'var(--color-text-light)', margin: '0 auto var(--space-4)' }} />
              <p style={{ color: 'var(--color-text-muted)' }}>No hay actividades en esta categoría</p>
            </div>
          </div>
        ) : (
          filteredActivities.map(activity => (
            <div key={activity.id} className="card">
              <div className="card-body">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 'var(--space-4)', flexWrap: 'wrap' }}>
                  <div style={{ flex: 1, minWidth: '250px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', marginBottom: 'var(--space-2)' }}>
                      <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: 'var(--text-lg)', fontWeight: 700, margin: 0 }}>
                        {activity.title}
                      </h3>
                      <span style={{
                        padding: '4px var(--space-2)',
                        borderRadius: 'var(--radius-full)',
                        background: `${getStatusColor(activity.status)}20`,
                        color: getStatusColor(activity.status),
                        fontSize: 'var(--text-xs)',
                        fontWeight: 600
                      }}>
                        {getStatusLabel(activity.status)}
                      </span>
                    </div>
                    
                    {activity.description && (
                      <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-muted)', marginBottom: 'var(--space-2)' }}>
                        {activity.description}
                      </p>
                    )}
                    
                    <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-muted)', marginBottom: 'var(--space-1)' }}>
                      <strong>Fecha límite:</strong> {new Date(activity.due_date).toLocaleDateString('es-ES', { year: 'numeric', month: 'long', day: 'numeric' })}
                    </p>
                    
                    {activity.assignees && activity.assignees.length > 0 && (
                      <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-muted)', display: 'flex', alignItems: 'center', gap: 'var(--space-1)' }}>
                        <Users size={14} />
                        <strong>Asignado a:</strong> {activity.assignees.map(u => `${u.first_name} ${u.last_name}`).join(', ')}
                      </p>
                    )}
                  </div>

                  <div style={{ display: 'flex', gap: 'var(--space-2)', flexWrap: 'wrap' }}>
                    <button
                      onClick={() => handleEdit(activity)}
                      className="btn btn-secondary"
                      title="Editar"
                    >
                      <Edit size={16} />
                    </button>
                    <button
                      onClick={() => handleDelete(activity.id)}
                      className="btn btn-error"
                      title="Eliminar"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Modal de formulario */}
      {showForm && (
        <ActivityForm
          activity={editingActivity}
          encounters={encounters}
          users={users}
          onSave={handleSave}
          onCancel={() => {
            setShowForm(false);
            setEditingActivity(null);
          }}
        />
      )}
    </>
  );
}
