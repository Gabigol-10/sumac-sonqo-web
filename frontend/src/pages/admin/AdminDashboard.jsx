import { useState, useEffect } from 'react';
import { Users, UserCheck, Calendar, CheckCircle, ClipboardList, BarChart2, MessageSquare, AlertCircle } from 'lucide-react';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import StatCard from '../../components/admin/StatCard';
import { getAdminStats } from '../../api/admin';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      setLoading(true);
      const data = await getAdminStats();
      setStats(data);
    } catch (err) {
      console.error('Error cargando estadísticas:', err);
      setError('Error al cargar las estadísticas del sistema');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
        <LoadingSpinner />
      </div>
    );
  }

  if (error) {
    return (
      <div className="card">
        <div className="card-body" style={{ textAlign: 'center', padding: 'var(--space-8)' }}>
          <AlertCircle size={48} style={{ color: 'var(--color-error)', margin: '0 auto var(--space-4)' }} />
          <p style={{ color: 'var(--color-error)' }}>{error}</p>
        </div>
      </div>
    );
  }

  if (!stats) return null;

  return (
    <>
      <div className="page-header">
        <h1 className="page-title">📊 Dashboard Administrativo</h1>
        <p className="page-subtitle">Estadísticas generales del sistema Sumac Sonqo</p>
      </div>

      {/* Sección: Usuarios */}
      <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: 'var(--text-xl)', fontWeight: 700, marginBottom: 'var(--space-4)', marginTop: 'var(--space-6)' }}>
        👥 Usuarios
      </h2>
      <div className="stat-grid">
        <StatCard
          icon={<Users />}
          label="Participantes Activos"
          value={stats.total_participants}
          color="var(--color-primary)"
        />
        <StatCard
          icon={<UserCheck />}
          label="Administradores"
          value={stats.total_admins}
          color="var(--color-secondary)"
        />
      </div>

      {/* Sección: Encuentros y Asistencia */}
      <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: 'var(--text-xl)', fontWeight: 700, marginBottom: 'var(--space-4)', marginTop: 'var(--space-8)' }}>
        📅 Encuentros y Asistencia
      </h2>
      <div className="stat-grid">
        <StatCard
          icon={<Calendar />}
          label="Total Encuentros"
          value={stats.total_encounters}
          color="var(--color-primary)"
        />
        <StatCard
          icon={<Calendar />}
          label="Publicados"
          value={stats.published_encounters}
          color="var(--color-success)"
        />
        <StatCard
          icon={<Calendar />}
          label="Borradores"
          value={stats.draft_encounters}
          color="var(--color-text-light)"
        />
        <StatCard
          icon={<CheckCircle />}
          label="Tasa de Asistencia"
          value={`${stats.average_attendance_rate}%`}
          color="var(--color-success)"
        />
      </div>

      {/* Sección: Actividades y Encuestas */}
      <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: 'var(--text-xl)', fontWeight: 700, marginBottom: 'var(--space-4)', marginTop: 'var(--space-8)' }}>
        📋 Actividades y Encuestas
      </h2>
      <div className="stat-grid">
        <StatCard
          icon={<ClipboardList />}
          label="Actividades Activas"
          value={stats.active_activities}
          color="var(--color-primary)"
        />
        <StatCard
          icon={<BarChart2 />}
          label="Encuestas Activas"
          value={stats.active_surveys}
          color="var(--color-secondary)"
        />
      </div>

      {/* Sección: Comunidad */}
      <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: 'var(--text-xl)', fontWeight: 700, marginBottom: 'var(--space-4)', marginTop: 'var(--space-8)' }}>
        💬 Comunidad
      </h2>
      <div className="stat-grid">
        <StatCard
          icon={<MessageSquare />}
          label="Total Posts"
          value={stats.total_posts}
          color="var(--color-primary)"
        />
        <StatCard
          icon={<AlertCircle />}
          label="Reflexiones Pendientes"
          value={stats.pending_reflections}
          color={stats.pending_reflections > 0 ? 'var(--color-warning)' : 'var(--color-success)'}
        />
      </div>
    </>
  );
}
