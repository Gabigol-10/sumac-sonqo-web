import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CheckCircle, XCircle, Clock, User } from 'lucide-react';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { getEncounters } from '../../api/encounters';
import { getEncounterAttendance, updateAttendance } from '../../api/admin';

const STATUS_OPTIONS = [
  { value: 'PENDING', label: 'Pendiente', color: 'var(--color-text-light)', icon: Clock },
  { value: 'CONFIRMED', label: 'Confirmado', color: 'var(--color-info)', icon: CheckCircle },
  { value: 'ATTENDED', label: 'Asistió', color: 'var(--color-success)', icon: CheckCircle },
  { value: 'ABSENT', label: 'Ausente', color: 'var(--color-error)', icon: XCircle }
];

export default function AdminAttendancePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [encounters, setEncounters] = useState([]);
  const [selectedEncounterId, setSelectedEncounterId] = useState(null);
  const [attendanceRecords, setAttendanceRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingAttendance, setLoadingAttendance] = useState(false);

  useEffect(() => {
    loadEncounters();
  }, []);

  useEffect(() => {
    const encounterId = searchParams.get('encounter');
    if (encounterId && encounters.length > 0) {
      setSelectedEncounterId(parseInt(encounterId));
      loadAttendance(parseInt(encounterId));
    }
  }, [searchParams, encounters]);

  const loadEncounters = async () => {
    try {
      setLoading(true);
      const data = await getEncounters();
      // Solo encuentros publicados
      const published = data.filter(e => e.is_published);
      setEncounters(published);
    } catch (error) {
      console.error('Error cargando encuentros:', error);
      alert('Error al cargar encuentros');
    } finally {
      setLoading(false);
    }
  };

  const loadAttendance = async (encounterId) => {
    try {
      setLoadingAttendance(true);
      const data = await getEncounterAttendance(encounterId);
      setAttendanceRecords(data);
    } catch (error) {
      console.error('Error cargando asistencia:', error);
      alert('Error al cargar registros de asistencia');
    } finally {
      setLoadingAttendance(false);
    }
  };

  const handleSelectEncounter = (encounterId) => {
    setSelectedEncounterId(encounterId);
    setSearchParams({ encounter: encounterId });
    loadAttendance(encounterId);
  };

  const handleUpdateStatus = async (userId, newStatus) => {
    if (!selectedEncounterId) return;

    try {
      await updateAttendance(selectedEncounterId, userId, newStatus);
      loadAttendance(selectedEncounterId);
    } catch (error) {
      console.error('Error actualizando asistencia:', error);
      alert('Error al actualizar la asistencia');
    }
  };

  const getStatusInfo = (status) => {
    return STATUS_OPTIONS.find(opt => opt.value === status) || STATUS_OPTIONS[0];
  };

  const selectedEncounter = encounters.find(e => e.id === selectedEncounterId);

  const stats = selectedEncounter ? {
    pending: attendanceRecords.filter(a => a.status === 'PENDING').length,
    confirmed: attendanceRecords.filter(a => a.status === 'CONFIRMED').length,
    attended: attendanceRecords.filter(a => a.status === 'ATTENDED').length,
    absent: attendanceRecords.filter(a => a.status === 'ABSENT').length
  } : null;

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
        <h1 className="page-title">✅ Control de Asistencia</h1>
        <p className="page-subtitle">Gestiona la asistencia de los participantes a los encuentros</p>
      </div>

      {/* Selector de encuentro */}
      <div className="form-group" style={{ marginBottom: 'var(--space-6)' }}>
        <label htmlFor="encounter-select">Seleccionar Encuentro:</label>
        <select
          id="encounter-select"
          value={selectedEncounterId || ''}
          onChange={(e) => handleSelectEncounter(parseInt(e.target.value))}
          className="form-input"
        >
          <option value="">-- Selecciona un encuentro --</option>
          {encounters.map(enc => (
            <option key={enc.id} value={enc.id}>
              {enc.title} - {new Date(enc.date).toLocaleDateString('es-ES')}
            </option>
          ))}
        </select>
      </div>

      {/* Contenido condicional */}
      {!selectedEncounter ? (
        <div className="card">
          <div className="card-body" style={{ textAlign: 'center', padding: 'var(--space-12)' }}>
            <User size={48} style={{ color: 'var(--color-text-light)', margin: '0 auto var(--space-4)' }} />
            <p style={{ color: 'var(--color-text-muted)' }}>Selecciona un encuentro para ver y gestionar la asistencia</p>
          </div>
        </div>
      ) : loadingAttendance ? (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '300px' }}>
          <LoadingSpinner />
        </div>
      ) : (
        <>
          {/* Estadísticas */}
          {stats && (
            <div className="stat-grid" style={{ marginBottom: 'var(--space-6)' }}>
              <div className="stat-card">
                <div className="stat-number">{stats.pending}</div>
                <div className="stat-label">Pendientes</div>
              </div>
              <div className="stat-card">
                <div className="stat-number">{stats.confirmed}</div>
                <div className="stat-label">Confirmados</div>
              </div>
              <div className="stat-card">
                <div className="stat-number">{stats.attended}</div>
                <div className="stat-label">Asistieron</div>
              </div>
              <div className="stat-card">
                <div className="stat-number">{stats.absent}</div>
                <div className="stat-label">Ausentes</div>
              </div>
            </div>
          )}

          {/* Lista de participantes */}
          <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: 'var(--text-lg)', fontWeight: 700, marginBottom: 'var(--space-4)' }}>
            Participantes ({attendanceRecords.length})
          </h2>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
            {attendanceRecords.map(record => {
              const statusInfo = getStatusInfo(record.status);
              const StatusIcon = statusInfo.icon;

              return (
                <div key={record.id} className="card">
                  <div className="card-body">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 'var(--space-4)', flexWrap: 'wrap' }}>
                      <div style={{ flex: 1, minWidth: '200px' }}>
                        <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: 'var(--text-base)', fontWeight: 600, marginBottom: 'var(--space-1)' }}>
                          {record.user.first_name} {record.user.last_name}
                        </h3>
                        <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-muted)', margin: 0 }}>
                          {record.user.email}
                        </p>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
                        <div style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 'var(--space-2)',
                          padding: '6px var(--space-3)',
                          borderRadius: 'var(--radius-full)',
                          background: `${statusInfo.color}20`,
                          color: statusInfo.color,
                          fontSize: 'var(--text-sm)',
                          fontWeight: 600
                        }}>
                          <StatusIcon size={16} />
                          {statusInfo.label}
                        </div>

                        <select
                          value={record.status}
                          onChange={(e) => handleUpdateStatus(record.user_id, e.target.value)}
                          style={{
                            padding: 'var(--space-2) var(--space-3)',
                            border: '1px solid var(--color-border)',
                            borderRadius: 'var(--radius-md)',
                            fontSize: 'var(--text-sm)',
                            cursor: 'pointer',
                            background: 'var(--color-surface)'
                          }}
                        >
                          {STATUS_OPTIONS.map(opt => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </>
  );
}
