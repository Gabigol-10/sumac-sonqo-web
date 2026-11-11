/**
 * Skeletons de carga — reemplazan spinners en la experiencia 2026.
 * Uso: <SkeletonCard />, <SkeletonList rows={4} />, <SkeletonHero />
 */

export function Skeleton({ className = '', style }) {
  return <div className={`skeleton ${className}`} style={style} aria-hidden="true" />;
}

export function SkeletonHero() {
  return (
    <div className="card skeleton-hero" role="status" aria-label="Cargando próximo encuentro…">
      <Skeleton className="skeleton-title" style={{ width: '40%' }} />
      <Skeleton className="skeleton-title skeleton-line-lg" style={{ width: '70%' }} />
      <Skeleton className="skeleton-line" style={{ width: '50%' }} />
      <div className="skeleton-row">
        <Skeleton className="skeleton-pill" style={{ width: 120 }} />
        <Skeleton className="skeleton-pill" style={{ width: 90 }} />
        <Skeleton className="skeleton-pill" style={{ width: 140 }} />
      </div>
    </div>
  );
}

export function SkeletonCard({ lines = 3 }) {
  return (
    <div className="card" role="status" aria-label="Cargando contenido…">
      <div className="card-body">
        <Skeleton className="skeleton-title" style={{ width: '55%' }} />
        {Array.from({ length: lines }).map((_, i) => (
          <Skeleton key={i} className="skeleton-line" style={{ width: `${85 - i * 15}%` }} />
        ))}
      </div>
    </div>
  );
}

export function SkeletonList({ rows = 4, compact = false }) {
  return (
    <div className="skeleton-list" role="status" aria-label="Cargando lista…">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="skeleton-list-item">
          {!compact && <Skeleton className="skeleton-avatar" />}
          <div style={{ flex: 1 }}>
            <Skeleton className="skeleton-line" style={{ width: '60%' }} />
            <Skeleton className="skeleton-line" style={{ width: '90%' }} />
          </div>
        </div>
      ))}
    </div>
  );
}

export function DashboardSkeleton() {
  return (
    <>
      <div className="page-header">
        <Skeleton className="skeleton-title" style={{ width: '45%', height: 34 }} />
        <Skeleton className="skeleton-line" style={{ width: '30%' }} />
      </div>
      <SkeletonHero />
      <div className="stat-grid" style={{ marginTop: 'var(--space-6)' }}>
        <SkeletonCard lines={1} />
        <SkeletonCard lines={1} />
        <SkeletonCard lines={1} />
      </div>
    </>
  );
}
