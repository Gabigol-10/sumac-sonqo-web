import { useState, useEffect } from 'react';
import { Plus, Calendar, Edit, Trash2, Eye, EyeOff, CheckSquare } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EncounterForm from '../../components/admin/EncounterForm';
import { getEncounters } from '../../api/encounters';
import { createEncounter, updateEncounter, deleteEncounter } from '../../api/admin';

export default function AdminEncountersPage() {
  const navigate = useNavigate();
  const [encounters, setEncounters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingEncounter, setEditingEncounter] = useState(null);
  const [filter, setFilter] = useState('ALL'); // ALL, PUBLISHED, DRAFT

  useEffect(() => {
    loadEncounters();
  }, []);

  const loadEncounters = async () => {
    try {
      setLoading(true);
      const data = await getEncounters();
      setEncounters(data);
    } catch (error) {
      console.error('Error cargando encuentros:', error);
      alert('Error al cargar encuentros');
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    setEditingEncounter(null);
    setShowForm(true);
  };

  const handleEdit = (encounter) => {
    setEditingEncounter(encounter);
    setShowForm(true);
  };

  const handleSave = async (formData) => {
    try {
      if (editingEncounter) {
        await updateEncounter(editingEncounter.id, formData);
        alert('Encuentro actualizado exitosamente');
      } else {
        await createEncounter(formData);
        alert('Encuentro creado exitosamente');
      }
      setShowForm(false);
      setEditingEncounter(null);
      loadEncounters();
    } catch (error) {
      console.error('Error guardando encuentro:', error);
      alert('Error al guardar el encuentro');
    }
  };

  const handleTogglePublish = async (encounter) => {
    const newStatus = !encounter.is_published;
    const action = newStatus ? 'publicar' : 'despublicar';
    
    if (!confirm(`¿Estás seguro de ${action} este encuentro?`)) return;

    try {
      await updateEncounter(encounter.id, { is_published: newStatus });
      alert(`Encuentro ${action === 'publicar' ? 'publicado' : 'despublicado'} exitosamente`);
      loadEncounters();
    } catch (error) {
      console.error('Error actualizando estado:', error);
      alert('Error al actualizar el estado del encuentro');
    }
  };

  const handleDelete = async (encounterId) => {
    if (!confirm('¿Estás seguro de eliminar este encuentro? Esta acción no se puede deshacer.')) return;

    try {
      await deleteEncounter(encounterId);
      alert('Encuentro eliminado exitosamente');
      loadEncounters();
    } catch (error) {
      console.error('Error eliminando encuentro:', error);
      alert('Error al eliminar el encuentro');
    }
  };

  const handleViewAttendance = (encounterId) => {
    navigate(`/admin/asistencia?encounter=${encounterId}`);
  };

  const filteredEncounters = encounters.filter(enc => {
    if (filter === 'ALL') return true;
    if (filter === 'PUBLISHED') return enc.is_published;
    if (filter === 'DRAFT') return !enc.is_published;
    return true;
  });

  const stats = {
    total: encounters.length,
    published: encounters.filter(e => e.is_published).length,
    draft: encounters.filter(e => !e.is_published).length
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
          <h1 className="page-title">📅 Gestión de Encuentros</h1>
          <p className="page-subtitle">Crea, edita y publica encuentros</p>
        </div>
        <button onClick={handleCreate} className="btn btn-primary">
          <Plus size={20} />
          Crear Encuentro
        </button>
      </div>

      {/* Estadísticas */}
      <div className="stat-grid" style={{ marginBottom: 'var(--space-6)' }}>
        <div className="stat-card">
          <div className="stat-number">{stats.total}</div>
          <div className="stat-label">Total Encuentros</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">{stats.published}</div>
          <div className="stat-label">Publicados</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">{stats.draft}</div>
          <div className="stat-label">Borradores</div>
        </div>
      </div>

      {/* Filtros */}
      <div style={{ display: 'flex', gap: 'var(--space-2)', marginBottom: 'var(--space-4)' }}>
        <button
          onClick={() => setFilter('ALL')}
          className={`btn ${filter === 'ALL' ? 'btn-primary' : 'btn-secondary'}`}
        >
          Todos
        </button>
        <button
          onClick={() => setFilter('PUBLISHED')}
          className={`btn ${filter === 'PUBLISHED' ? 'btn-primary' : 'btn-secondary'}`}
        >
          Publicados
        </button>
        <button
          onClick={() => setFilter('DRAFT')}
          className={`btn ${filter === 'DRAFT' ? 'btn-primary' : 'btn-secondary'}`}
        >
          Borradores
        </button>
      </div>

      {/* Lista de encuentros */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
        {filteredEncounters.length === 0 ? (
          <div className="card">
            <div className="card-body" style={{ textAlign: 'center', padding: 'var(--space-12)' }}>
              <Calendar size={48} style={{ color: 'var(--color-text-light)', margin: '0 auto var(--space-4)' }} />
              <p style={{ color: 'var(--color-text-muted)' }}>No hay encuentros en esta categoría</p>
            </div>
          </div>
        ) : (
          filteredEncounters.map(encounter => (
            <div key={encounter.id} className="card">
              <div className="card-body">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 'var(--space-4)', flexWrap: 'wrap' }}>
                  <div style={{ flex: 1, minWidth: '250px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', marginBottom: 'var(--space-2)' }}>
                      <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: 'var(--text-lg)', fontWeight: 700, margin: 0 }}>
                        {encounter.title}
                      </h3>
                      <span style={{
                        padding: '4px var(--space-2)',
                        borderRadius: 'var(--radius-full)',
                        background: encounter.is_published ? 'var(--color-success-light)' : 'var(--color-warning-light)',
                        color: encounter.is_published ? 'var(--color-success)' : 'var(--color-warning)',
                        fontSize: 'var(--text-xs)',
                        fontWeight: 600
                      }}>
                        {encounter.is_published ? 'PUBLICADO' : 'BORRADOR'}
                      </span>
                    </div>
                    <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-muted)', marginBottom: 'var(--space-1)' }}>
                      <strong>Tema:</strong> {encounter.theme}
                    </p>
                    <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-muted)', marginBottom: 'var(--space-1)' }}>
                      📅 {new Date(encounter.date).toLocaleDateString('es-ES', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                      {' a las '}{encounter.time}
                    </p>
                    <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-muted)' }}>
                      📍 {encounter.location}
                    </p>
                  </div>

                  <div style={{ display: 'flex', gap: 'var(--space-2)', flexWrap: 'wrap' }}>
                    {encounter.is_published && (
                      <button
                        onClick={() => handleViewAttendance(encounter.id)}
                        className="btn btn-secondary"
                        title="Ver asistencia"
                      >
                        <CheckSquare size={16} />
                        Asistencia
                      </button>
                    )}
                    <button
                      onClick={() => handleTogglePublish(encounter)}
                      className="btn btn-secondary"
                      title={encounter.is_published ? 'Despublicar' : 'Publicar'}
                    >
                      {encounter.is_published ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                    <button
                      onClick={() => handleEdit(encounter)}
                      className="btn btn-secondary"
                      title="Editar"
                    >
                      <Edit size={16} />
                    </button>
                    <button
                      onClick={() => handleDelete(encounter.id)}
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
        <EncounterForm
          encounter={editingEncounter}
          onSave={handleSave}
          onCancel={() => {
            setShowForm(false);
            setEditingEncounter(null);
          }}
        />
      )}
    </>
  );
}
