import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, CheckCircle, XCircle, Clock, ArrowRight } from 'lucide-react';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { getEncounters } from '../../api/encounters';

export default function AttendancePage() {
  const navigate = useNavigate();
  const [encounters, setEncounters] = useState([]);
  const [loading, setLoading] = useState(true);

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

  const getAttendanceStatus = (encounter) => {
    if (!encounter.my_attendance) {
      return { status: 'PENDING', label: 'Sin confirmar', color: 'var(--color-text-light)', icon: <Clock size={18} /> };
    }
    
    switch (encounter.my_attendance.status) {
      case 'CONFIRMED':
        return { status: 'CONFIRMED', label: 'Confirmada', color: 'var(--color-success)', icon: <CheckCircle size={18} /> };
      case 'ATTENDED':
        return { status: 'ATTENDED', label: 'Asistido', color: 'var(--color-success)', icon: <CheckCircle size={18} /> };
      case 'ABSENT':
        return { status: 'ABSENT', label: 'Ausente', color: 'var(--color-error)', icon: <XCircle size={18} /> };
      default:
        return { status: 'PENDING', label: 'Pendiente', color: 'var(--color-text-light)', icon: <Clock size={18} /> };
    }
  };

  const isPast = (date) => new Date(date) < new Date();

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
        <LoadingSpinner />
      </div>
    );
  }

  const upcomingEncounters = encounters.filter(e => !isPast(e.date));
  const pastEncounters = encounters.filter(e => isPast(e.date));

  const confirmedCount = upcomingEncounters.filter(e => e.my_attendance?.status === 'CONFIRMED').length;
  const attendedCount = pastEncounters.filter(e => e.my_attendance?.status === 'ATTENDED').length;
  const totalPast = pastEncounters.length;
  const attendanceRate = totalPast > 0 ? ((attendedCount / totalPast) * 100).toFixed(0) : 0;

  return (
    <>
      <div className="page-header">
        <h1 className="page-title">✅ Mi Asistencia</h1>
        <p className="page-subtitle">Revisa tu historial de asistencia a los encuentros</p>
      </div>

      {/* Estadísticas */}
      <div className="stat-grid" style={{ marginBottom: 'var(--space-6)' }}>
        <div className="stat-card">
          <div className="stat-number">{confirmedCount}</div>
          <div className="stat-label">Confirmadas</div>
          <CheckCircle size={20} style={{ color: 'var(--color-success)', margin: '0 auto var(--space-2)' }} />
        </div>
        <div className="stat-card">
          <div className="stat-number">{attendedCount}/{totalPast}</div>
          <div className="stat-label">Asistencias</div>
          <Calendar size={20} style={{ color: 'var(--color-primary)', margin: '0 auto var(--space-2)' }} />
        </div>
        <div className="stat-card">
          <div className="stat-number">{attendanceRate}%</div>
          <div className="stat-label">Tasa de Asistencia</div>
        </div>
      </div>

      {/* Próximos Encuentros */}
      {upcomingEncounters.length > 0 && (
        <>
          <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: 'var(--text-xl)', fontWeight: 700, marginBottom: 'var(--space-4)' }}>
            📅 Próximos Encuentros
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)', marginBottom: 'var(--space-8)' }}>
            {upcomingEncounters.map(encounter => {
              const attendance = getAttendanceStatus(encounter);
              return (
                <div
                  key={encounter.id}
                  className="card"
                  style={{ cursor: 'pointer' }}
                  onClick={() => navigate(`/encuentros/${encounter.id}`)}
                >
                  <div className="card-body">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 'var(--space-4)' }}>
                      <div style={{ flex: 1 }}>
                        <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: 'var(--text-lg)', fontWeight: 700, marginBottom: 'var(--space-2)' }}>
                          {encounter.title}
                        </h3>
                        <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-muted)', marginBottom: 'var(--space-3)' }}>
                          {new Date(encounter.date).toLocaleDateString('es-ES', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                        </p>
                        <div style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 'var(--space-2)',
                          padding: '4px var(--space-3)',
                          borderRadius: 'var(--radius-full)',
                          background: `${attendance.color}20`,
                          color: attendance.color,
                          fontSize: 'var(--text-sm)',
                          fontWeight: 600
                        }}>
                          {attendance.icon}
                          {attendance.label}
                        </div>
                      </div>
                      <ArrowRight size={24} style={{ color: 'var(--color-primary)', flexShrink: 0 }} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {/* Historial */}
      {pastEncounters.length > 0 && (
        <>
          <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: 'var(--text-xl)', fontWeight: 700, marginBottom: 'var(--space-4)' }}>
            📜 Historial de Encuentros
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
            {pastEncounters.map(encounter => {
              const attendance = getAttendanceStatus(encounter);
              return (
                <div key={encounter.id} className="card" style={{ opacity: 0.8 }}>
                  <div className="card-body">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 'var(--space-4)' }}>
                      <div style={{ flex: 1 }}>
                        <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: 'var(--text-lg)', fontWeight: 700, marginBottom: 'var(--space-2)' }}>
                          {encounter.title}
                        </h3>
                        <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-muted)', marginBottom: 'var(--space-3)' }}>
                          {new Date(encounter.date).toLocaleDateString('es-ES', { year: 'numeric', month: 'long', day: 'numeric' })}
                        </p>
                        <div style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 'var(--space-2)',
                          padding: '4px var(--space-3)',
                          borderRadius: 'var(--radius-full)',
                          background: `${attendance.color}20`,
                          color: attendance.color,
                          fontSize: 'var(--text-sm)',
                          fontWeight: 600
                        }}>
                          {attendance.icon}
                          {attendance.label}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {encounters.length === 0 && (
        <div className="card">
          <div className="card-body" style={{ textAlign: 'center', padding: 'var(--space-12)' }}>
            <Calendar size={48} style={{ color: 'var(--color-text-light)', margin: '0 auto var(--space-4)' }} />
            <p style={{ color: 'var(--color-text-muted)' }}>No hay encuentros registrados aún</p>
          </div>
        </div>
      )}
    </>
  );
}
