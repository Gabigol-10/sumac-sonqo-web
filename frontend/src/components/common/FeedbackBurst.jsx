import { motion, useReducedMotion } from 'motion/react';
import AndeanHeart from './AndeanHeart';

/**
 * FeedbackBurst — Confirmación cálida al completar una acción
 * (confirmar asistencia, votar, completar actividad).
 * Mini explosión de corazones + check con dibujo animado.
 */
export default function FeedbackBurst({ show, message = '¡Listo!' }) {
  const prefersReduced = useReducedMotion();

  if (!show) return null;

  if (prefersReduced) {
    return (
      <div className="feedback-burst" role="status">
        <AndeanHeart size={40} variant="solid" />
        <span>{message}</span>
      </div>
    );
  }

  return (
    <div className="feedback-burst" role="status" aria-live="polite">
      <motion.div
        initial={{ scale: 0, rotate: -12 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: 'spring', stiffness: 320, damping: 16 }}
        className="feedback-burst-check"
      >
        <svg width="34" height="34" viewBox="0 0 34 34" fill="none" aria-hidden="true">
          <motion.path
            d="M8 18 L14 24 L26 10"
            stroke="var(--color-surface)"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.35, delay: 0.1, ease: 'easeOut' }}
          />
        </svg>
      </motion.div>

      {/* Corazones flotando */}
      {[0, 1, 2].map((i) => (
        <motion.div
          key={i}
          className="feedback-burst-heart"
          style={{ left: `${38 + i * 12}%` }}
          initial={{ y: 6, opacity: 0, scale: 0.4 }}
          animate={{ y: -34 - i * 8, opacity: [0, 1, 0], scale: 0.9 - i * 0.15 }}
          transition={{ duration: 0.8, delay: 0.15 + i * 0.12, ease: 'easeOut' }}
          aria-hidden="true"
        >
          <AndeanHeart size={14 - i * 2} variant="solid" />
        </motion.div>
      ))}

      <motion.span
        initial={{ opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="feedback-burst-text"
      >
        {message}
      </motion.span>
    </div>
  );
}
