import { ClipboardList } from 'lucide-react';

export default function AdminActivitiesPage() {
  return (
    <>
      <div className="page-header">
        <h1 className="page-title">📋 Gestión de Actividades</h1>
        <p className="page-subtitle">Crea y asigna actividades a los participantes</p>
      </div>

      <div className="card">
        <div className="card-body" style={{ textAlign: 'center', padding: 'var(--space-12)' }}>
          <ClipboardList size={64} style={{ color: 'var(--color-primary)', margin: '0 auto var(--space-4)' }} />
          <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: 'var(--text-xl)', fontWeight: 700, marginBottom: 'var(--space-2)' }}>
            Gestión de Actividades
          </h2>
          <p style={{ color: 'var(--color-text-muted)', marginBottom: 'var(--space-4)' }}>
            Esta funcionalidad estará disponible próximamente.
          </p>
          <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-light)' }}>
            Por ahora, las actividades se gestionan mediante los endpoints de la API.
          </p>
        </div>
      </div>
    </>
  );
}
