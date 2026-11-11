import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Calendar, MapPin, Clock, ArrowLeft, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { SkeletonHero, SkeletonCard } from '../../components/common/Skeleton';
import FeedbackBurst from '../../components/common/FeedbackBurst';
import { getEncounterById, updateMyAttendance } from '../../api/encounters';

export default function EncounterDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [encounter, setEncounter] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [message, setMessage] = useState(null);
  const [burst, setBurst] = useState(false);

  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    loadEncounter();
  }, [id]);

  const loadEncounter = async () => {
    try {
      const data = await getEncounterById(id);
      setEncounter(data);
    } catch (error) {
      console.error('Error cargando encuentro:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAttendance = async (status) => {
    try {
      setUpdating(true);
      await updateMyAttendance(id, status);
      setMessage({ type: 'success', text: status === 'CONFIRMED' ? '¡Asistencia confirmada!' : 'Confirmación cancelada' });
      if (status === 'CONFIRMED') {
        setBurst(true);
        setTimeout(() => setBurst(false), 1600);
      }
      await loadEncounter(); // Recargar para actualizar el estado
    } catch (error) {
      setMessage({ type: 'error', text: error.response?.data?.detail || 'Error actualizando asistencia' });
    } finally {
      setUpdating(false);
      setTimeout(() => setMessage(null), 3000);
    }
  };

  if (loading) {
    return (
      <>
        <SkeletonHero />
        <SkeletonCard lines={4} />
      </>
    );
  }

  if (!encounter) {
    return (
      <div className="card">
        <div className="card-body" style={{ textAlign: 'center', padding: 'var(--space-12)' }}>
          <AlertCircle size={48} style={{ color: 'var(--color-error)', margin: '0 auto var(--space-4)' }} />
          <p style={{ color: 'var(--color-text-muted)' }}>Encuentro no encontrado</p>
          <button onClick={() => navigate('/encuentros')} className="btn btn-secondary" style={{ marginTop: 'var(--space-4)' }}>
            <ArrowLeft size={16} /> Volver a Encuentros
          </button>
        </div>
      </div>
    );
  }

  const isPast = new Date(encounter.date) < new Date();
  const isConfirmed = encounter.my_attendance?.status === 'CONFIRMED';

  return (
    <>
      <button
        onClick={() => navigate('/encuentros')}
        className="btn btn-ghost"
        style={{ marginBottom: 'var(--space-4)', minHeight: 44 }}
      >
        <ArrowLeft size={16} /> Volver
      </button>

      <FeedbackBurst show={burst} message="¡Asistencia confirmada!" />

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

      <motion.div
        className="hero-card"
        style={{ marginBottom: 'var(--space-6)' }}
        initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
      >
        {isPast && (
          <span style={{
            display: 'inline-block',
            fontSize: 'var(--text-xs)',
            fontWeight: 700,
            background: 'rgba(255,255,255,0.2)',
            padding: '4px var(--space-3)',
            borderRadius: 'var(--radius-md)',
            marginBottom: 'var(--space-3)'
          }}>
            ENCUENTRO PASADO
          </span>
        )}
        <h1 className="hero-card-title" style={{ fontSize: 'var(--text-3xl)' }}>
          {encounter.title}
        </h1>
        <p style={{ fontSize: 'var(--text-lg)', fontWeight: 600, opacity: 0.92, marginBottom: 'var(--space-6)' }}>
          {encounter.theme}
        </p>
        <div className="hero-card-meta" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: 'var(--space-3)', fontSize: 'var(--text-base)' }}>
          <span>
            <Calendar size={20} aria-hidden="true" />
            {new Date(encounter.date).toLocaleDateString('es-ES', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </span>
          <span>
            <Clock size={20} aria-hidden="true" />
            {encounter.time}
          </span>
          <span>
            <MapPin size={20} aria-hidden="true" />
            {encounter.location}
          </span>
        </div>
      </motion.div>

      {encounter.description && (
        <div className="card" style={{ marginBottom: 'var(--space-6)' }}>
          <div className="card-header">
            <h2 style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 'var(--text-lg)' }}>
              Descripción
            </h2>
          </div>
          <div className="card-body">
            <p style={{ color: 'var(--color-text-muted)', lineHeight: 1.7 }}>{encounter.description}</p>
          </div>
        </div>
      )}

      {!isPast && (
        <div className="card">
          <div className="card-header">
            <h2 style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 'var(--text-lg)' }}>
              Mi Asistencia
            </h2>
          </div>
          <div className="card-body">
            {isConfirmed ? (
              <>
                <motion.div
                  style={{
                    padding: 'var(--space-4)',
                    background: 'var(--color-success-soft)',
                    borderRadius: 'var(--radius-md)',
                    border: '2px solid var(--color-success)',
                    marginBottom: 'var(--space-4)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 'var(--space-2)'
                  }}
                  initial={prefersReducedMotion ? false : { scale: 0.96, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 18 }}
                >
                  <CheckCircle size={20} style={{ color: 'var(--color-success)' }} aria-hidden="true" />
                  <span style={{ color: 'var(--color-success)', fontWeight: 600 }}>Has confirmado tu asistencia a este encuentro</span>
                </motion.div>
                <button
                  onClick={() => handleAttendance('PENDING')}
                  disabled={updating}
                  className="btn btn-secondary"
                >
                  {updating ? <><div className="spinner spinner-sm" /> Cancelando...</> : <><XCircle size={16} /> Cancelar Confirmación</>}
                </button>
              </>
            ) : (
              <>
                <p style={{ color: 'var(--color-text-muted)', marginBottom: 'var(--space-4)' }}>
                  ¿Asistirás a este encuentro? Confirma tu presencia para que podamos organizar mejor.
                </p>
                <motion.button
                  onClick={() => handleAttendance('CONFIRMED')}
                  disabled={updating}
                  className="btn btn-primary btn-lg"
                  whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
                >
                  {updating ? <><div className="spinner spinner-sm" style={{ borderColor: 'rgba(255,255,255,0.3)', borderTopColor: '#fff' }} /> Confirmando...</> : <><CheckCircle size={16} /> Confirmar Asistencia</>}
                </motion.button>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
