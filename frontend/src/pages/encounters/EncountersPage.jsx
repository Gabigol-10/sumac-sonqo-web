import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, MapPin, Clock, ArrowRight } from 'lucide-react';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { getEncounters } from '../../api/encounters';
import { slideDown, staggerChildren } from '../../utils/gsap';
import { useReducedMotion } from '../../hooks/useReducedMotion';

export default function EncountersPage() {
  const navigate = useNavigate();
  const [encounters, setEncounters] = useState([]);
  const [loading, setLoading] = useState(true);

  const headerRef = useRef(null);
  const listRef = useRef(null);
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

  // Animaciones después de cargar
  useEffect(() => {
    if (!loading && !prefersReducedMotion) {
      if (headerRef.current) {
        slideDown(headerRef.current, { duration: 0.5 });
      }
      if (listRef.current && encounters.length > 0) {
        staggerChildren(listRef.current, { 
          duration: 0.5, 
          stagger: 0.1,
          delay: 0.3,
          selector: '> .card'
        });
      }
    }
  }, [loading, encounters.length, prefersReducedMotion]);

  const isPastEncounter = (date) => {
    return new Date(date) < new Date();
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
        <h1 className="page-title">📅 Encuentros</h1>
        <p className="page-subtitle">Conoce los próximos encuentros de nuestra comunidad</p>
      </div>

      {encounters.length === 0 ? (
        <div className="card">
          <div className="card-body" style={{ textAlign: 'center', padding: 'var(--space-12)' }}>
            <Calendar size={48} style={{ color: 'var(--color-text-light)', margin: '0 auto var(--space-4)' }} />
            <p style={{ color: 'var(--color-text-muted)' }}>No hay encuentros publicados por el momento</p>
          </div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }} ref={listRef}>
          {encounters.map(encounter => (
            <div 
              key={encounter.id} 
              className="card" 
              style={{ 
                cursor: 'pointer',
                transition: 'all var(--transition-fast)',
                opacity: isPastEncounter(encounter.date) ? 0.7 : 1
              }}
              onClick={() => navigate(`/encuentros/${encounter.id}`)}
              onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
              onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
            >
              <div className="card-body">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 'var(--space-4)' }}>
                  <div style={{ flex: 1 }}>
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
                        <Calendar size={16} />
                        <span>{new Date(encounter.date).toLocaleDateString('es-ES', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                        <Clock size={16} />
                        <span>{encounter.time}</span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                        <MapPin size={16} />
                        <span>{encounter.location}</span>
                      </div>
                    </div>
                  </div>
                  <ArrowRight size={24} style={{ color: 'var(--color-primary)', flexShrink: 0 }} />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
