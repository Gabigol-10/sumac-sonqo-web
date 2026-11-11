import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, AlertCircle, CheckCircle, Calendar, Users, MessageCircle } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { useAuth } from '../../context/AuthContext';
import AndeanHeart from '../../components/common/AndeanHeart';
import OrganicBackground from '../../components/common/OrganicBackground';

// Logo versiones para modo claro/oscuro
import chapelLogoLight from '../../assets/chapel_logo_light.jpg';
import chapelLogoDark from '../../assets/chapel_logo_dark.jpg';
import { useTheme } from '../../hooks/useTheme';

const brandFeatures = [
  { icon: <Calendar size={16} />, text: 'Confirma tu asistencia a los encuentros' },
  { icon: <Users size={16} />, text: 'Participa en actividades y encuestas' },
  { icon: <MessageCircle size={16} />, text: 'Comparte reflexiones con la comunidad' },
];

export default function LoginPage() {
  const { login } = useAuth();
  const location  = useLocation();

  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);

  // Mensaje de bienvenida post-registro
  const justRegistered = location.state?.registered;

  const prefersReducedMotion = useReducedMotion();
  const { theme } = useTheme();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.email || !form.password) {
      setError('Por favor completa todos los campos.');
      return;
    }
    setLoading(true);
    try {
      await login(form.email, form.password);
    } catch (err) {
      const msg = err.response?.data?.detail ?? 'Credenciales incorrectas. Verifica tu email y contraseña.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <OrganicBackground variant="soft" />

      <motion.div
        className="auth-shell"
        initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
      >
        {/* Panel de marca (desktop) */}
        <div className="auth-brand" aria-hidden="true">
          <motion.div
            className="auth-brand-heart"
            animate={prefersReducedMotion ? undefined : { rotate: [0, -4, 3, 0] }}
            transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
          >
            <AndeanHeart size={56} variant="duotone" />
          </motion.div>
          <h2 className="auth-brand-title">
            La comunidad que <em>late junta</em>
          </h2>
          <p className="auth-brand-subtitle">
            Tu espacio para encontrarnos, crecer y compartir la fe en comunidad.
          </p>
          <div className="auth-brand-features">
            {brandFeatures.map((f, i) => (
              <motion.div
                key={i}
                className="auth-brand-feature"
                initial={prefersReducedMotion ? false : { opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 + i * 0.12, duration: 0.35 }}
              >
                <span className="auth-brand-feature-dot">{f.icon}</span>
                {f.text}
              </motion.div>
            ))}
          </div>
        </div>

        {/* Tarjeta del formulario */}
        <motion.div
          className="auth-card"
          initial={prefersReducedMotion ? false : { opacity: 0, y: 32, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.45, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="auth-logo">
            <img
              src={theme === 'dark' ? chapelLogoDark : chapelLogoLight}
              alt="Capilla Sumac Sonqo"
              className="login-logo"
            />
            <h1 className="auth-logo-title">Sumac Sonqo</h1>
            <p className="auth-logo-subtitle">Bienvenido de nuevo a la comunidad</p>
          </div>

          {/* Banner post-registro */}
          {justRegistered && (
            <motion.div
              className="alert alert-success"
              style={{ marginBottom: 'var(--space-5)' }}
              initial={prefersReducedMotion ? false : { opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <CheckCircle size={18} />
              <span>¡Registro exitoso! Ahora inicia sesión para unirte a la comunidad.</span>
            </motion.div>
          )}

          {/* Error */}
          {error && (
            <motion.div
              className="alert alert-error"
              style={{ marginBottom: 'var(--space-5)' }}
              initial={prefersReducedMotion ? false : { opacity: 0, x: 0 }}
              animate={{ opacity: 1, x: [0, -8, 8, -5, 5, 0] }}
              transition={{ duration: 0.4 }}
              role="alert"
            >
              <AlertCircle size={18} />
              <span>{error}</span>
            </motion.div>
          )}

          {/* Formulario */}
          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            <div className="form-group">
              <label className="form-label" htmlFor="email">Correo electrónico</label>
              <div style={{ position: 'relative' }}>
                <Mail size={18} className="input-icon" aria-hidden="true" />
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="tu@email.com"
                  className={`form-input input-with-icon${error ? ' error' : ''}`}
                  value={form.email}
                  onChange={handleChange}
                  disabled={loading}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="password">Contraseña</label>
              <div style={{ position: 'relative' }}>
                <Lock size={18} className="input-icon" aria-hidden="true" />
                <input
                  id="password"
                  name="password"
                  type={showPass ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="Tu contraseña"
                  className={`form-input input-with-icon${error ? ' error' : ''}`}
                  style={{ paddingRight: '48px' }}
                  value={form.password}
                  onChange={handleChange}
                  disabled={loading}
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="input-password-toggle"
                  aria-label={showPass ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                >
                  <motion.span
                    animate={{ rotate: showPass ? 180 : 0 }}
                    transition={{ duration: 0.25 }}
                    style={{ display: 'flex' }}
                  >
                    {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
                  </motion.span>
                </button>
              </div>
            </div>

            <motion.button
              type="submit"
              id="login-submit"
              className="btn btn-primary btn-full btn-lg"
              disabled={loading}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
            >
              {loading ? (
                <><div className="spinner spinner-sm" style={{ borderColor: 'rgba(255,255,255,0.3)', borderTopColor: '#fff' }} /> Iniciando sesión...</>
              ) : 'Iniciar Sesión'}
            </motion.button>
          </form>

          <div className="auth-footer">
            ¿Aún no tienes cuenta?{' '}
            <Link to="/registro">Únete a la comunidad</Link>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}

