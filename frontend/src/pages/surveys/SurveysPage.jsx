import { useState, useEffect } from 'react';
import { CheckCircle, AlertCircle } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { SkeletonList } from '../../components/common/Skeleton';
import EmptyState from '../../components/common/EmptyState';
import FeedbackBurst from '../../components/common/FeedbackBurst';
import { getActiveSurveys, voteSurvey, getSurveyResults } from '../../api/surveys';

export default function SurveysPage() {
  const [surveys, setSurveys] = useState([]);
  const [results, setResults] = useState({});
  const [loading, setLoading] = useState(true);
  const [voting, setVoting] = useState(null);
  const [message, setMessage] = useState(null);
  const [burst, setBurst] = useState(false);

  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    loadSurveys();
  }, []);

  const loadSurveys = async () => {
    try {
      const data = await getActiveSurveys();
      setSurveys(data);

      // Intentar cargar resultados de cada encuesta
      // (el backend devolverá 403 si no ha votado, lo cual es esperado)
      for (const survey of data) {
        try {
          const resultsData = await getSurveyResults(survey.id);
          setResults(prev => ({ ...prev, [survey.id]: resultsData }));
        } catch (error) {
          // Si es 403, significa que no ha votado aún - esto es normal
          if (error.response?.status !== 403) {
            console.error(`Error cargando resultados de encuesta ${survey.id}:`, error);
          }
        }
      }
    } catch (error) {
      console.error('Error cargando encuestas:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleVote = async (surveyId, option) => {
    try {
      setVoting(surveyId);
      await voteSurvey(surveyId, option);
      setMessage({ type: 'success', text: '¡Voto registrado exitosamente!' });
      setBurst(true);
      setTimeout(() => setBurst(false), 1600);
      await loadSurveys();
    } catch (error) {
      setMessage({ type: 'error', text: error.response?.data?.detail || 'Error registrando el voto' });
    } finally {
      setVoting(null);
      setTimeout(() => setMessage(null), 3000);
    }
  };

  if (loading) {
    return (
      <>
        <div className="page-header">
          <h1 className="page-title">📊 Encuestas</h1>
          <p className="page-subtitle">Participa en las encuestas activas de la comunidad</p>
        </div>
        <SkeletonList rows={3} />
      </>
    );
  }

  return (
    <>
      <div className="page-header">
        <h1 className="page-title">📊 Encuestas</h1>
        <p className="page-subtitle">Participa en las encuestas activas de la comunidad</p>
      </div>

      <FeedbackBurst show={burst} message="¡Voto registrado!" />

      {message && (
        <motion.div
          className={`alert alert-${message.type}`}
          style={{ marginBottom: 'var(--space-4)' }}
          initial={prefersReducedMotion ? false : { opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          role="status"
        >
          {message.type === 'success' ? <CheckCircle size={18} /> : <AlertCircle size={18} />}
          <span>{message.text}</span>
        </motion.div>
      )}

      {surveys.length === 0 ? (
        <EmptyState
          title="No hay encuestas activas en este momento"
          message="Cuando el equipo abra una nueva votación, aparecerá aquí para que participes con tu voto."
        />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
          {surveys.map((survey, i) => (
            <motion.div
              key={survey.id}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: Math.min(i * 0.08, 0.4), ease: 'easeOut' }}
            >
              <div className="card">
                <div className="card-header">
                  <h3 style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 'var(--text-lg)' }}>
                    {survey.question}
                  </h3>
                </div>
                <div className="card-body">
                  {!survey.user_has_voted ? (
                    // Mostrar opciones para votar
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
                      {survey.options.map((option, index) => (
                        <motion.button
                          key={index}
                          onClick={() => handleVote(survey.id, option)}
                          disabled={voting === survey.id}
                          className="btn btn-secondary"
                          style={{ justifyContent: 'flex-start', textAlign: 'left' }}
                          whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
                        >
                          {voting === survey.id ? (
                            <><div className="spinner spinner-sm" /> Votando...</>
                          ) : (
                            option
                          )}
                        </motion.button>
                      ))}
                    </div>
                  ) : (
                    // Mostrar resultados
                    <>
                      <div style={{
                        padding: 'var(--space-3)',
                        background: 'var(--color-success-soft)',
                        borderRadius: 'var(--radius-md)',
                        marginBottom: 'var(--space-4)',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 'var(--space-2)',
                        fontSize: 'var(--text-sm)'
                      }}>
                        <CheckCircle size={16} style={{ color: 'var(--color-success)' }} aria-hidden="true" />
                        <span style={{ color: 'var(--color-success)', fontWeight: 600 }}>
                          Ya votaste en esta encuesta
                        </span>
                      </div>
                      {results[survey.id] && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
                          {Object.entries(results[survey.id].results).map(([option, count]) => {
                            const percentage = (count / results[survey.id].total_votes) * 100 || 0;
                            return (
                              <div key={option}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 'var(--space-1)', fontSize: 'var(--text-sm)' }}>
                                  <span style={{ fontWeight: 600 }}>{option}</span>
                                  <span style={{ color: 'var(--color-text-muted)' }}>{count} votos ({percentage.toFixed(0)}%)</span>
                                </div>
                                <div style={{
                                  width: '100%',
                                  height: '8px',
                                  background: 'var(--color-bg)',
                                  borderRadius: 'var(--radius-full)',
                                  overflow: 'hidden'
                                }}>
                                  <motion.div
                                    initial={prefersReducedMotion ? false : { width: 0 }}
                                    animate={{ width: `${percentage}%` }}
                                    transition={{ duration: 0.5, ease: 'easeOut' }}
                                    style={{
                                      height: '100%',
                                      background: 'linear-gradient(90deg, var(--color-primary), var(--color-terracota))',
                                      borderRadius: 'var(--radius-full)'
                                    }}
                                  />
                                </div>
                              </div>
                            );
                          })}
                          <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-muted)', marginTop: 'var(--space-2)' }}>
                            Total de votos: {results[survey.id].total_votes}
                          </p>
                        </div>
                      )}
                    </>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </>
  );
}
