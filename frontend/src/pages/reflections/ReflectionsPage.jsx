import { useState, useEffect } from 'react';
import { BookOpen, Send, User, Lock, CheckCircle, AlertCircle } from 'lucide-react';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { getEncounters } from '../../api/encounters';
import { getReflectionsByEncounter, createReflection } from '../../api/reflections';

export default function ReflectionsPage() {
  const [encounters, setEncounters] = useState([]);
  const [selectedEncounterId, setSelectedEncounterId] = useState('');
  const [reflections, setReflections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingReflections, setLoadingReflections] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  
  const [form, setForm] = useState({
    content: '',
    is_anonymous: false
  });
  const [message, setMessage] = useState(null);

  useEffect(() => {
    loadEncounters();
  }, []);

  useEffect(() => {
    if (selectedEncounterId) {
      loadReflections();
    }
  }, [selectedEncounterId]);

  const loadEncounters = async () => {
    try {
      const data = await getEncounters();
      // Solo encuentros pasados (para reflexionar sobre ellos)
      const past = data.filter(e => new Date(e.date) < new Date());
      setEncounters(past);
      if (past.length > 0) {
        setSelectedEncounterId(past[0].id);
      }
    } catch (error) {
      console.error('Error cargando encuentros:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadReflections = async () => {
    if (!selectedEncounterId) return;
    
    try {
      setLoadingReflections(true);
      const data = await getReflectionsByEncounter(selectedEncounterId);
      setReflections(data);
    } catch (error) {
      console.error('Error cargando reflexiones:', error);
    } finally {
      setLoadingReflections(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!form.content.trim()) {
      setMessage({ type: 'error', text: 'Por favor escribe tu reflexión' });
      return;
    }

    if (!selectedEncounterId) {
      setMessage({ type: 'error', text: 'Por favor selecciona un encuentro' });
      return;
    }

    try {
      setSubmitting(true);
      await createReflection(parseInt(selectedEncounterId), {
        content: form.content,
        is_anonymous: form.is_anonymous
      });
      setMessage({ type: 'success', text: '¡Reflexión enviada exitosamente!' });
      setForm({ content: '', is_anonymous: false });
      await loadReflections();
    } catch (error) {
      setMessage({ type: 'error', text: error.response?.data?.detail || 'Error enviando la reflexión' });
    } finally {
      setSubmitting(false);
      setTimeout(() => setMessage(null), 4000);
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
        <LoadingSpinner />
      </div>
    );
  }

  const selectedEncounter = encounters.find(e => e.id === parseInt(selectedEncounterId));

  return (
    <>
      <div className="page-header">
        <h1 className="page-title">💭 Reflexiones</h1>
        <p className="page-subtitle">Comparte tus pensamientos sobre los encuentros</p>
      </div>

      {encounters.length === 0 ? (
        <div className="card">
          <div className="card-body" style={{ textAlign: 'center', padding: 'var(--space-12)' }}>
            <BookOpen size={48} style={{ color: 'var(--color-text-light)', margin: '0 auto var(--space-4)' }} />
            <p style={{ color: 'var(--color-text-muted)' }}>
              No hay encuentros pasados aún. Las reflexiones se escriben después de cada encuentro.
            </p>
          </div>
        </div>
      ) : (
        <>
          {/* Formulario de nueva reflexión */}
          <div className="card" style={{ marginBottom: 'var(--space-6)' }}>
            <div className="card-header">
              <h2 style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 'var(--text-lg)' }}>
                Escribe una Reflexión
              </h2>
            </div>
            <div className="card-body">
              {message && (
                <div className={`alert alert-${message.type}`} style={{ marginBottom: 'var(--space-4)' }}>
                  {message.type === 'success' ? <CheckCircle size={18} /> : <AlertCircle size={18} />}
                  <span>{message.text}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
                <div className="form-group">
                  <label className="form-label" htmlFor="encounter">Encuentro</label>
                  <select
                    id="encounter"
                    className="form-input"
                    value={selectedEncounterId}
                    onChange={(e) => setSelectedEncounterId(e.target.value)}
                    disabled={submitting}
                  >
                    {encounters.map(encounter => (
                      <option key={encounter.id} value={encounter.id}>
                        {encounter.title} - {new Date(encounter.date).toLocaleDateString('es-ES')}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="content">Tu Reflexión</label>
                  <textarea
                    id="content"
                    className="form-input"
                    rows="6"
                    placeholder="Escribe aquí tus pensamientos, aprendizajes y experiencias del encuentro..."
                    value={form.content}
                    onChange={(e) => setForm({ ...form, content: e.target.value })}
                    disabled={submitting}
                    style={{ resize: 'vertical', fontFamily: 'var(--font-body)' }}
                  />
                  <span className="form-help">Las reflexiones serán revisadas por los administradores antes de publicarse</span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                  <input
                    type="checkbox"
                    id="is_anonymous"
                    checked={form.is_anonymous}
                    onChange={(e) => setForm({ ...form, is_anonymous: e.target.checked })}
                    disabled={submitting}
                    style={{ width: '18px', height: '18px', cursor: 'pointer' }}
                  />
                  <label htmlFor="is_anonymous" style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', cursor: 'pointer', fontSize: 'var(--text-sm)', color: 'var(--color-text-muted)' }}>
                    <Lock size={14} />
                    Publicar como anónima
                  </label>
                </div>

                <button type="submit" disabled={submitting} className="btn btn-primary">
                  {submitting ? (
                    <><div className="spinner spinner-sm" style={{ borderColor: 'rgba(255,255,255,0.3)', borderTopColor: '#fff' }} /> Enviando...</>
                  ) : (
                    <><Send size={16} /> Enviar Reflexión</>
                  )}
                </button>
              </form>
            </div>
          </div>

          {/* Reflexiones publicadas */}
          {selectedEncounter && (
            <div className="card">
              <div className="card-header">
                <h2 style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 'var(--text-lg)' }}>
                  Reflexiones de: {selectedEncounter.title}
                </h2>
              </div>
              <div className="card-body">
                {loadingReflections ? (
                  <div style={{ display: 'flex', justifyContent: 'center', padding: 'var(--space-8)' }}>
                    <LoadingSpinner />
                  </div>
                ) : reflections.length === 0 ? (
                  <p style={{ textAlign: 'center', color: 'var(--color-text-muted)', padding: 'var(--space-8)' }}>
                    No hay reflexiones publicadas para este encuentro aún
                  </p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
                    {reflections.map(reflection => (
                      <div
                        key={reflection.id}
                        style={{
                          padding: 'var(--space-4)',
                          background: 'var(--color-bg)',
                          borderRadius: 'var(--radius-md)',
                          borderLeft: '4px solid var(--color-primary)'
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', marginBottom: 'var(--space-2)', fontSize: 'var(--text-sm)', color: 'var(--color-text-muted)' }}>
                          {reflection.is_anonymous ? (
                            <>
                              <Lock size={14} />
                              <span style={{ fontStyle: 'italic' }}>Anónimo</span>
                            </>
                          ) : (
                            <>
                              <User size={14} />
                              <span style={{ fontWeight: 600 }}>
                                {reflection.user?.first_name} {reflection.user?.last_name}
                              </span>
                            </>
                          )}
                          <span>•</span>
                          <span>{new Date(reflection.created_at).toLocaleDateString('es-ES')}</span>
                        </div>
                        <p style={{ color: 'var(--color-text)', lineHeight: 1.7, margin: 0 }}>
                          {reflection.content}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </>
      )}
    </>
  );
}
