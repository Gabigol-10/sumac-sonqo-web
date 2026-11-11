import { useState, useEffect, useRef } from 'react';
import { BarChart2, CheckCircle, AlertCircle } from 'lucide-react';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { getActiveSurveys, voteSurvey, getSurveyResults } from '../../api/surveys';
import { slideDown, staggerChildren } from '../../utils/gsap';
import { useReducedMotion } from '../../hooks/useReducedMotion';

export default function SurveysPage() {
  const [surveys, setSurveys] = useState([]);
  const [results, setResults] = useState({});
  const [loading, setLoading] = useState(true);
  const [voting, setVoting] = useState(null);
  const [message, setMessage] = useState(null);

  const headerRef = useRef(null);
  const listRef = useRef(null);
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

  // Animaciones después de cargar
  useEffect(() => {
    if (!loading && !prefersReducedMotion) {
      if (headerRef.current) {
        slideDown(headerRef.current, { duration: 0.5 });
      }
      if (listRef.current && surveys.length > 0) {
        staggerChildren(listRef.current, { 
          duration: 0.5, 
          stagger: 0.12,
          delay: 0.3,
          selector: '> .card'
        });
      }
    }
  }, [loading, surveys.length, prefersReducedMotion]);

  const handleVote = async (surveyId, option) => {
    try {
      setVoting(surveyId);
      await voteSurvey(surveyId, option);
      setMessage({ type: 'success', text: '¡Voto registrado exitosamente!' });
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
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <>
      <div className="page-header" ref={headerRef}>
        <h1 className="page-title">📊 Encuestas</h1>
        <p className="page-subtitle">Participa en las encuestas activas de la comunidad</p>
      </div>

      {message && (
        <div className={`alert alert-${message.type}`} style={{ marginBottom: 'var(--space-4)' }}>
          {message.type === 'success' ? <CheckCircle size={18} /> : <AlertCircle size={18} />}
          <span>{message.text}</span>
        </div>
      )}

      {surveys.length === 0 ? (
        <div className="card">
          <div className="card-body" style={{ textAlign: 'center', padding: 'var(--space-12)' }}>
            <BarChart2 size={48} style={{ color: 'var(--color-text-light)', margin: '0 auto var(--space-4)' }} />
            <p style={{ color: 'var(--color-text-muted)' }}>No hay encuestas activas en este momento</p>
          </div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }} ref={listRef}>
          {surveys.map(survey => (
            <div key={survey.id} className="card">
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
                      <button
                        key={index}
                        onClick={() => handleVote(survey.id, option)}
                        disabled={voting === survey.id}
                        className="btn btn-secondary"
                        style={{ justifyContent: 'flex-start', textAlign: 'left' }}
                      >
                        {voting === survey.id ? (
                          <><div className="spinner spinner-sm" /> Votando...</>
                        ) : (
                          option
                        )}
                      </button>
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
                      <CheckCircle size={16} style={{ color: 'var(--color-success)' }} />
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
                                <div style={{ 
                                  width: `${percentage}%`, 
                                  height: '100%', 
                                  background: 'var(--color-primary)',
                                  borderRadius: 'var(--radius-full)',
                                  transition: 'width var(--transition-normal)'
                                }} />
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
          ))}
        </div>
      )}
    </>
  );
}
