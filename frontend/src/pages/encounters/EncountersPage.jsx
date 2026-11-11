import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, MapPin, Clock, ChevronRight } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { SkeletonList } from '../../components/common/Skeleton';
import EmptyState from '../../components/common/EmptyState';
import { getEncounters } from '../../api/encounters';

export default function EncountersPage() {
  const navigate = useNavigate();
  const [encounters, setEncounters] = useState([]);
  const [loading, setLoading] = useState(true);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    loadEncounters();
  }, []);

  const loadEncounters = async () => {
    try {
      const data = await getEncounters();
      setEncounters(data);
    } catch (error) {
      console.error('Error cargando encuentros:', error);
    } finally {
      setLoading(false);
    }
  };

  const isPastEncounter = (date) => {
    return new Date(date) < new Date();
  };

  if (loading) {
    return (
      <>
        <div className="page-header">
          <h1 className="page-title">📅 Encuentros</h1>
          <p className="page-subtitle">Conoce los próximos encuentros de nuestra comunidad</p>
        </div>
        <SkeletonList rows={4} />
      </>
    );
  }

  return (
    <>
      <div className="page-header">
        <h1 className="page-title">📅 Encuentros</h1>
        <p className="page-subtitle">Conoce los próximos encuentros de nuestra comunidad</p>
      </div>

      {encounters.length === 0 ? (
        <EmptyState
          title="No hay encuentros publicados por el momento"
          message="Cuando el equipo programe el próximo encuentro, aparecerá aquí para que confirmes tu asistencia."
        />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          {encounters.map((encounter, i) => (
            <motion.div
              key={encounter.id}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: Math.min(i * 0.07, 0.35), ease: 'easeOut' }}
            >
              <div
                className="card"
                style={{
                  cursor: 'pointer',
                  opacity: isPastEncounter(encounter.date) ? 0.72 : 1
                }}
                onClick={() => navigate(`/encuentros/${encounter.id}`)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => { if (e.key === 'Enter') navigate(`/encuentros/${encounter.id}`); }}
                aria-label={`Ver encuentro ${encounter.title}`}
              >
                <div className="card-body">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 'var(--space-4)' }}>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      {isPastEncounter(encounter.date) && (
                        <span style={{
                          display: 'inline-block',
                          fontSize: 'var(--text-xs)',
                          fontWeight: 700,
                          color: 'var(--color-text-muted)',
                          background: 'var(--color-bg)',
                          padding: '2px var(--space-2)',
                          borderRadius: 'var(--radius-sm)',
                          marginBottom: 'var(--space-2)'
                        }}>
                          PASADO
                        </span>
                      )}
                      {encounter.my_attendance === 'CONFIRMED' && !isPastEncounter(encounter.date) && (
                        <span style={{
                          display: 'inline-block',
                          fontSize: 'var(--text-xs)',
                          fontWeight: 700,
                          color: 'var(--color-success)',
                          background: 'var(--color-success-soft)',
                          padding: '2px var(--space-2)',
                          borderRadius: 'var(--radius-sm)',
                          marginBottom: 'var(--space-2)'
                        }}>
                          ✓ ASISTENCIA CONFIRMADA
                        </span>
                      )}
                      <h3 style={{
                        fontFamily: 'var(--font-heading)',
                        fontSize: 'var(--text-xl)',
                        fontWeight: 700,
                        marginBottom: 'var(--space-2)',
                        color: 'var(--color-text)'
                      }}>
                        {encounter.title}
                      </h3>
                      <p style={{
                        color: 'var(--color-primary)',
                        fontWeight: 600,
                        fontSize: 'var(--text-sm)',
                        marginBottom: 'var(--space-3)'
                      }}>
                        {encounter.theme}
                      </p>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)', fontSize: 'var(--text-sm)', color: 'var(--color-text-muted)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                          <Calendar size={16} aria-hidden="true" />
                          <span>{new Date(encounter.date).toLocaleDateString('es-ES', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                          <Clock size={16} aria-hidden="true" />
                          <span>{encounter.time}</span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                          <MapPin size={16} aria-hidden="true" />
                          <span>{encounter.location}</span>
                        </div>
                      </div>
                    </div>
                    <ChevronRight size={24} style={{ color: 'var(--color-primary)', flexShrink: 0 }} aria-hidden="true" />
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
