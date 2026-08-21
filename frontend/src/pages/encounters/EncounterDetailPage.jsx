import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Calendar, MapPin, Clock, ArrowLeft, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { getEncounterById, updateMyAttendance } from '../../api/encounters';

export default function EncounterDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [encounter, setEncounter] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [message, setMessage] = useState(null);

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
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
        <LoadingSpinner />
      </div>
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
  const myAttendance = encounter.my_attendance;
  const isConfirmed = myAttendance?.status === 'CONFIRMED';

  return (
    <>
      <button 
        onClick={() => navigate('/encuentros')} 
        className="btn btn-ghost"
        style={{ marginBottom: 'var(--space-4)' }}
      >
        <ArrowLeft size={16} /> Volver
      </button>

      {message && (
        <div className={`alert alert-${message.type}`} style={{ marginBottom: 'var(--space-4)' }}>
          {message.type === 'success' ? <CheckCircle size={18} /> : <AlertCircle size={18} />}
          <span>{message.text}</span>
        </div>
      )}

      <div className="card" style={{ marginBottom: 'var(--space-6)', background: 'linear-gradient(135deg, var(--color-primary), var(--color-primary-dark))', color: 'white', border: 'none' }}>
        <div className="card-body">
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
          <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: 'var(--text-3xl)', fontWeight: 800, marginBottom: 'var(--space-2)' }}>
            {encounter.title}
          </h1>
          <p style={{ fontSize: 'var(--text-xl)', fontWeight: 600, opacity: 0.9, marginBottom: 'var(--space-6)' }}>
            {encounter.theme}
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)', fontSize: 'var(--text-base)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
              <Calendar size={20} />
              <span>{new Date(encounter.date).toLocaleDateString('es-ES', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
              <Clock size={20} />
              <span>{encounter.time}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
              <MapPin size={20} />
              <span>{encounter.location}</span>
            </div>
          </div>
        </div>
      </div>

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
                <div style={{ 
                  padding: 'var(--space-4)', 
                  background: 'var(--color-success-soft)', 
                  borderRadius: 'var(--radius-md)',
                  border: '2px solid var(--color-success)',
                  marginBottom: 'var(--space-4)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 'var(--space-2)'
                }}>
                  <CheckCircle size={20} style={{ color: 'var(--color-success)' }} />
                  <span style={{ color: 'var(--color-success)', fontWeight: 600 }}>Has confirmado tu asistencia a este encuentro</span>
                </div>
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
                <button 
                  onClick={() => handleAttendance('CONFIRMED')}
                  disabled={updating}
                  className="btn btn-primary"
                >
                  {updating ? <><div className="spinner spinner-sm" style={{ borderColor: 'rgba(255,255,255,0.3)', borderTopColor: '#fff' }} /> Confirmando...</> : <><CheckCircle size={16} /> Confirmar Asistencia</>}
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
