export default function StatCard({ icon, label, value, color = 'var(--color-primary)' }) {
  return (
    <div className="stat-card">
      <div style={{ color: color, fontSize: '2rem', marginBottom: 'var(--space-2)' }}>
        {icon}
      </div>
      <div className="stat-number" style={{ color: color }}>
        {value}
      </div>
      <div className="stat-label">{label}</div>
    </div>
  );
}
