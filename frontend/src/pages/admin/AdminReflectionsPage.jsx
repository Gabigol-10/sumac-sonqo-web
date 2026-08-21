import { useState, useEffect } from 'react';
import { BookOpen, Check, X, Eye, EyeOff } from 'lucide-react';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { getAllReflections, approveReflection } from '../../api/admin';

export default function AdminReflectionsPage() {
  const [reflections, setReflections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL'); // ALL, APPROVED, PENDING

  useEffect(() => {
    loadReflections();
  }, []);

  const loadReflections = async () => {
    try {
      setLoading(true);
      const data = await getAllReflections();
      setReflections(data);
    } catch (error) {
      console.error('Error cargando reflexiones:', error);
      alert('Error al cargar reflexiones');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (reflectionId, isApproved) => {
    const action = isApproved ? 'aprobar' : 'rechazar';
    if (!confirm(`¿Estás seguro de ${action} esta reflexión?`)) return;

    try {
      await approveReflection(reflectionId, isApproved);
      alert(`Reflexión ${action === 'aprobar' ? 'aprobada' : 'rechazada'} exitosamente`);
      loadReflections();
    } catch (error) {
      console.error('Error moderando reflexión:', error);
      alert('Error al moderar la reflexión');
    }
  };

  const filteredReflections = reflections.filter(ref => {
    if (filter === 'ALL') return true;
    if (filter === 'APPROVED') return ref.is_approved;
    if (filter === 'PENDING') return !ref.is_approved;
    return true;
  });

  const stats = {
    total: reflections.length,
    approved: reflections.filter(r => r.is_approved).length,
    pending: reflections.filter(r => !r.is_approved).length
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
        <h1 className="page-title">📖 Moderación de Reflexiones</h1>
        <p className="page-subtitle">Aprueba o rechaza reflexiones de los participantes</p>
      </div>

      {/* Estadísticas */}
      <div className="stat-grid" style={{ marginBottom: 'var(--space-6)' }}>
        <div className="stat-card">
          <div className="stat-number">{stats.total}</div>
          <div className="stat-label">Total Reflexiones</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">{stats.approved}</div>
          <div className="stat-label">Aprobadas</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">{stats.pending}</div>
          <div className="stat-label">Pendientes</div>
        </div>
      </div>

      {/* Filtros */}
      <div style={{ display: 'flex', gap: 'var(--space-2)', marginBottom: 'var(--space-4)' }}>
        <button
          onClick={() => setFilter('ALL')}
          className={`btn ${filter === 'ALL' ? 'btn-primary' : 'btn-secondary'}`}
        >
          Todas
        </button>
        <button
          onClick={() => setFilter('APPROVED')}
          className={`btn ${filter === 'APPROVED' ? 'btn-primary' : 'btn-secondary'}`}
        >
          Aprobadas
        </button>
        <button
          onClick={() => setFilter('PENDING')}
          className={`btn ${filter === 'PENDING' ? 'btn-primary' : 'btn-secondary'}`}
        >
          Pendientes
        </button>
      </div>

      {/* Lista */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
        {filteredReflections.length === 0 ? (
          <div className="card">
            <div className="card-body" style={{ textAlign: 'center', padding: 'var(--space-12)' }}>
              <BookOpen size={48} style={{ color: 'var(--color-text-light)', margin: '0 auto var(--space-4)' }} />
              <p style={{ color: 'var(--color-text-muted)' }}>No hay reflexiones en esta categoría</p>
            </div>
          </div>
        ) : (
          filteredReflections.map(reflection => (
            <div key={reflection.id} className="card">
              <div className="card-body">
                <div style={{ marginBottom: 'var(--space-3)' }}>
                  <div style={{ display: 'flex', gap: 'var(--space-2)', alignItems: 'center', marginBottom: 'var(--space-2)' }}>
                    {reflection.is_anonymous ? (
                      <span style={{
                        padding: '4px var(--space-2)',
                        borderRadius: 'var(--radius-full)',
                        background: 'var(--color-warning-soft)',
                        color: 'var(--color-warning)',
                        fontSize: 'var(--text-xs)',
                        fontWeight: 600,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 'var(--space-1)'
                      }}>
                        <EyeOff size={12} />
                        ANÓNIMA
                      </span>
                    ) : (
                      <span style={{
                        padding: '4px var(--space-2)',
                        borderRadius: 'var(--radius-full)',
                        background: 'var(--color-info-soft)',
                        color: 'var(--color-info)',
                        fontSize: 'var(--text-xs)',
                        fontWeight: 600,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 'var(--space-1)'
                      }}>
                        <Eye size={12} />
                        PÚBLICA
                      </span>
                    )}
                    <span style={{
                      padding: '4px var(--space-2)',
                      borderRadius: 'var(--radius-full)',
                      background: reflection.is_approved ? 'var(--color-success-soft)' : 'var(--color-warning-soft)',
                      color: reflection.is_approved ? 'var(--color-success)' : 'var(--color-warning)',
                      fontSize: 'var(--text-xs)',
                      fontWeight: 600
                    }}>
                      {reflection.is_approved ? 'APROBADA' : 'PENDIENTE'}
                    </span>
                  </div>
                  <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-muted)', marginBottom: 'var(--space-1)' }}>
                    <strong>Autor real:</strong> {reflection.user.first_name} {reflection.user.last_name}
                  </p>
                  <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-light)' }}>
                    {new Date(reflection.created_at).toLocaleDateString('es-ES', { year: 'numeric', month: 'long', day: 'numeric' })}
                  </p>
                </div>

                <p style={{ fontSize: 'var(--text-base)', lineHeight: '1.6', marginBottom: 'var(--space-4)' }}>
                  {reflection.content}
                </p>

                <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
                  {!reflection.is_approved && (
                    <button
                      onClick={() => handleApprove(reflection.id, true)}
                      className="btn btn-success"
                    >
                      <Check size={16} />
                      Aprobar
                    </button>
                  )}
                  {reflection.is_approved && (
                    <button
                      onClick={() => handleApprove(reflection.id, false)}
                      className="btn btn-error"
                    >
                      <X size={16} />
                      Rechazar
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </>
  );
}
