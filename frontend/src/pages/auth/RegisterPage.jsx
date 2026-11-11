import { useState } from 'react';
import { Link } from 'react-router-dom';
import { User, Mail, Lock, Eye, EyeOff, AlertCircle, Heart, Sparkles, Shield, KeyRound } from 'lucide-react';
import { motion, useReducedMotion, AnimatePresence } from 'motion/react';
import { useAuth } from '../../context/AuthContext';
import OrganicBackground from '../../components/common/OrganicBackground';
import AndeanHeart from '../../components/common/AndeanHeart';

export default function RegisterPage() {
  const { register } = useAuth();

  const [form, setForm] = useState({
    first_name: '', last_name: '', email: '', password: '', confirmPassword: '',
  });
  const [error, setError]   = useState('');
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [isCoordinator, setIsCoordinator] = useState(false);
  const [adminCode, setAdminCode] = useState('');

  const prefersReducedMotion = useReducedMotion();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { first_name, last_name, email, password, confirmPassword } = form;

    if (!first_name || !last_name || !email || !password) {
      setError('Por favor completa todos los campos.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Las contraseñas no coinciden.');
      return;
    }
    if (password.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres.');
      return;
    }
    if (isCoordinator && !adminCode.trim()) {
      setError('Ingresa el código de coordinador para crear una cuenta de administrador.');
      return;
    }

    setLoading(true);
    try {
      const payload = { first_name, last_name, email, password };
      if (isCoordinator) {
        payload.role = 'ADMIN';
        payload.admin_code = adminCode.trim();
      }
      await register(payload);
      // AuthContext redirige a /login con state { registered: true }
    } catch (err) {
      const msg = err.response?.data?.detail ?? 'Error al registrarse. El correo puede estar en uso.';
      setError(typeof msg === 'string' ? msg : JSON.stringify(msg));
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
            Únete y haz que <em>el corazón crezca</em>
          </h2>
          <p className="auth-brand-subtitle">
            Crea tu cuenta para participar de los encuentros, actividades y la vida de la comunidad.
          </p>
          <div className="auth-brand-features">
            <div className="auth-brand-feature">
              <span className="auth-brand-feature-dot"><Sparkles size={16} /></span>
              Registro libre para miembros de la capilla
            </div>
            <div className="auth-brand-feature">
              <span className="auth-brand-feature-dot"><Heart size={16} /></span>
              Tus reflexiones pueden ser anónimas
            </div>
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
            <div style={{ margin: '0 auto var(--space-4)', display: 'flex' }}>
              <AndeanHeart size={72} variant="duotone" />
            </div>
            <h1 className="auth-logo-title">Únete a Sumac Sonqo</h1>
            <p className="auth-logo-subtitle">Crea tu cuenta para participar en la comunidad</p>
          </div>

          {/* Error */}
          {error && (
            <motion.div
              className="alert alert-error"
              style={{ marginBottom: 'var(--space-5)' }}
              initial={prefersReducedMotion ? false : { opacity: 0 }}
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
            <div className="auth-form-row two-cols">
              <div className="form-group">
                <label className="form-label" htmlFor="first_name">Nombre</label>
                <div style={{ position: 'relative' }}>
                  <User size={16} className="input-icon" aria-hidden="true" />
                  <input
                    id="first_name" name="first_name" type="text"
                    autoComplete="given-name" placeholder="Gabriel"
                    className="form-input input-with-icon"
                    style={{ paddingLeft: '38px' }}
                    value={form.first_name} onChange={handleChange} disabled={loading}
                  />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="last_name">Apellido</label>
                <input
                  id="last_name" name="last_name" type="text"
                  autoComplete="family-name" placeholder="Gomez"
                  className="form-input"
                  value={form.last_name} onChange={handleChange} disabled={loading}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="email">Correo electrónico</label>
              <div style={{ position: 'relative' }}>
                <Mail size={18} className="input-icon" aria-hidden="true" />
                <input
                  id="email" name="email" type="email"
                  autoComplete="email" placeholder="tu@email.com"
                  className="form-input input-with-icon"
                  value={form.email} onChange={handleChange} disabled={loading}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="password">Contraseña</label>
              <div style={{ position: 'relative' }}>
                <Lock size={18} className="input-icon" aria-hidden="true" />
                <input
                  id="password" name="password"
                  type={showPass ? 'text' : 'password'}
                  autoComplete="new-password" placeholder="Mínimo 6 caracteres"
                  className="form-input input-with-icon"
                  style={{ paddingRight: '48px' }}
                  value={form.password} onChange={handleChange} disabled={loading}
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
              <span className="form-help">Mínimo 6 caracteres</span>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="confirmPassword">Confirmar contraseña</label>
              <div style={{ position: 'relative' }}>
                <Lock size={18} className="input-icon" aria-hidden="true" />
                <input
                  id="confirmPassword" name="confirmPassword"
                  type={showPass ? 'text' : 'password'}
                  autoComplete="new-password" placeholder="Repite tu contraseña"
                  className={`form-input input-with-icon${form.confirmPassword && form.password !== form.confirmPassword ? ' error' : ''}`}
                  value={form.confirmPassword} onChange={handleChange} disabled={loading}
                />
              </div>
              {form.confirmPassword && form.password !== form.confirmPassword && (
                <span className="form-error">Las contraseñas no coinciden</span>
              )}
            </div>

            {/* ¿Eres coordinador/a? */}
            <div className="form-group">
              <label className="checkbox-row" htmlFor="isCoordinator">
                <input
                  id="isCoordinator"
                  type="checkbox"
                  checked={isCoordinator}
                  onChange={(e) => { setIsCoordinator(e.target.checked); if (error) setError(''); }}
                  disabled={loading}
                />
                <span className="checkbox-row-text">
                  <Shield size={16} aria-hidden="true" />
                  Soy coordinador/a del grupo (rol administrador)
                </span>
              </label>
            </div>

            <AnimatePresence initial={false}>
              {isCoordinator && (
                <motion.div
                  initial={prefersReducedMotion ? false : { opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={prefersReducedMotion ? { opacity: 0, height: 0 } : { opacity: 0, height: 0 }}
                  transition={{ duration: 0.25, ease: 'easeOut' }}
                  style={{ overflow: 'hidden' }}
                >
                  <div className="form-group">
                    <label className="form-label" htmlFor="adminCode">Código de coordinador</label>
                    <div style={{ position: 'relative' }}>
                      <KeyRound size={18} className="input-icon" aria-hidden="true" />
                      <input
                        id="adminCode" name="adminCode" type="password"
                        autoComplete="off" placeholder="Código compartido por la capilla"
                        className="form-input input-with-icon"
                        style={{ paddingLeft: '38px' }}
                        value={adminCode} onChange={(e) => { setAdminCode(e.target.value); if (error) setError(''); }}
                        disabled={loading}
                      />
                    </div>
                    <span className="form-help">
                      Solo con un código válido se crea la cuenta como administrador.
                    </span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <motion.button
              type="submit"
              id="register-submit"
              className="btn btn-primary btn-full btn-lg"
              disabled={loading}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
            >
              {loading ? (
                <><div className="spinner spinner-sm" style={{ borderColor: 'rgba(255,255,255,0.3)', borderTopColor: '#fff' }} /> Creando cuenta...</>
              ) : 'Crear mi cuenta'}
            </motion.button>
          </form>

          <div className="auth-footer">
            ¿Ya tienes cuenta?{' '}
            <Link to="/login">Inicia sesión aquí</Link>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}
