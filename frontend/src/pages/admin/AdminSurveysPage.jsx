import { useState, useEffect } from 'react';
import { BarChart2, Eye, EyeOff, Trash2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { getSurveys } from '../../api/surveys';
import { updateSurveyStatus, deleteSurvey } from '../../api/admin';

export default function AdminSurveysPage() {
  const navigate = useNavigate();
  const [surveys, setSurveys] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSurveys();
  }, []);

  const loadSurveys = async () => {
    try {
      setLoading(true);
      const data = await getSurveys();
      setSurveys(data);
    } catch (error) {
      console.error('Error cargando encuestas:', error);
      alert('Error al cargar encuestas');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleStatus = async (surveyId, currentStatus) => {
    const newStatus = !currentStatus;
    const action = newStatus ? 'activar' : 'desactivar';

    try {
      await updateSurveyStatus(surveyId, newStatus);
      alert(`Encuesta ${action === 'activar' ? 'activada' : 'desactivada'} exitosamente`);
      loadSurveys();
    } catch (error) {
      console.error('Error actualizando encuesta:', error);
      alert('Error al actualizar la encuesta');
    }
  };

  const handleDelete = async (surveyId) => {
    if (!confirm('¿Eliminar esta encuesta? Solo se puede eliminar si no tiene votos.')) return;

    try {
      await deleteSurvey(surveyId);
      alert('Encuesta eliminada exitosamente');
      loadSurveys();
    } catch (error) {
      console.error('Error eliminando encuesta:', error);
      const message = error.response?.data?.detail || 'Error al eliminar la encuesta';
      alert(message);
    }
  };

  const handleViewResults = (surveyId) => {
    navigate(`/encuestas?survey=${surveyId}`);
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
        <h1 className="page-title">📊 Gestión de Encuestas</h1>
        <p className="page-subtitle">Administra las encuestas y sus estados</p>
      </div>

      <div className="stat-grid" style={{ marginBottom: 'var(--space-6)' }}>
        <div className="stat-card">
          <div className="stat-number">{surveys.length}</div>
          <div className="stat-label">Total Encuestas</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">{surveys.filter(s => s.is_active).length}</div>
          <div className="stat-label">Activas</div>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
        {surveys.length === 0 ? (
          <div className="card">
            <div className="card-body" style={{ textAlign: 'center', padding: 'var(--space-12)' }}>
              <BarChart2 size={48} style={{ color: 'var(--color-text-light)', margin: '0 auto var(--space-4)' }} />
              <p style={{ color: 'var(--color-text-muted)' }}>No hay encuestas creadas</p>
            </div>
          </div>
        ) : (
          surveys.map(survey => (
            <div key={survey.id} className="card">
              <div className="card-body">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 'var(--space-4)', flexWrap: 'wrap' }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', marginBottom: 'var(--space-2)' }}>
                      <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: 'var(--text-lg)', fontWeight: 700, margin: 0 }}>
                        {survey.question}
                      </h3>
                      <span style={{
                        padding: '4px var(--space-2)',
                        borderRadius: 'var(--radius-full)',
                        background: survey.is_active ? 'var(--color-success-soft)' : 'var(--color-text-light)20',
                        color: survey.is_active ? 'var(--color-success)' : 'var(--color-text-light)',
                        fontSize: 'var(--text-xs)',
                        fontWeight: 600
                      }}>
                        {survey.is_active ? 'ACTIVA' : 'INACTIVA'}
                      </span>
                    </div>
                    <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-muted)' }}>
                      Opciones: {survey.options.join(', ')}
                    </p>
                  </div>

                  <div style={{ display: 'flex', gap: 'var(--space-2)', flexWrap: 'wrap' }}>
                    <button
                      onClick={() => handleViewResults(survey.id)}
                      className="btn btn-secondary"
                      title="Ver resultados"
                    >
                      <BarChart2 size={16} />
                      Resultados
                    </button>
                    <button
                      onClick={() => handleToggleStatus(survey.id, survey.is_active)}
                      className="btn btn-secondary"
                      title={survey.is_active ? 'Desactivar' : 'Activar'}
                    >
                      {survey.is_active ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                    <button
                      onClick={() => handleDelete(survey.id)}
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
    </>
  );
}
