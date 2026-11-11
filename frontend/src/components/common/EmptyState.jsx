import AndeanHeart from './AndeanHeart';

/**
 * EmptyState — Estados vacíos amigables con el motivo AndeanHeart.
 * Tono cercano y cálido, nunca técnico ni frío.
 */
export default function EmptyState({ title, message, action, heartSize = 64 }) {
  return (
    <div className="empty-state">
      <div className="empty-state-heart">
        <AndeanHeart size={heartSize} variant="duotone" animated />
      </div>
      <h3 className="empty-state-title">{title}</h3>
      {message && <p className="empty-state-message">{message}</p>}
      {action && <div className="empty-state-action">{action}</div>}
    </div>
  );
}
