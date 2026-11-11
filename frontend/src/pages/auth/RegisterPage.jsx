import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { User, Mail, Lock, Eye, EyeOff, AlertCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { slideUp, fadeIn, shake, bounce, rotate } from '../../utils/gsap';
import { useReducedMotion } from '../../hooks/useReducedMotion';

export default function RegisterPage() {
  const { register } = useAuth();

  const [form, setForm] = useState({
    first_name: '', last_name: '', email: '', password: '', confirmPassword: '',
  });
  const [error, setError]   = useState('');
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);

  // Refs para animaciones
  const cardRef = useRef(null);
  const logoRef = useRef(null);
  const formRef = useRef(null);
  const errorRef = useRef(null);
  const toggleRef = useRef(null);

  const prefersReducedMotion = useReducedMotion();

  // Animación de entrada
  useEffect(() => {
    if (prefersReducedMotion) return;

    slideUp(cardRef.current, { duration: 0.6, distance: 40 });
    bounce(logoRef.current, { delay: 0.3 });
    fadeIn(formRef.current, { delay: 0.4, duration: 0.5 });
  }, [prefersReducedMotion]);

  // Animar errores
  useEffect(() => {
    if (error && errorRef.current && !prefersReducedMotion) {
      shake(errorRef.current);
    }
  }, [error, prefersReducedMotion]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    if (error) setError('');
  };

  const handleTogglePassword = () => {
    setShowPass(!showPass);
    if (!prefersReducedMotion && toggleRef.current) {
      rotate(toggleRef.current, { degrees: 180, duration: 0.3 });
    }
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

    setLoading(true);
    try {
      await register({ first_name, last_name, email, password });
      // AuthContext redirige a /login con state { registered: true }
    } catch (err) {
      const msg = err.response?.data?.detail ?? 'Error al registrarse. El correo puede estar en uso.';
      setError(typeof msg === 'string' ? msg : JSON.stringify(msg));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page animated-gradient-bg">
      <div className="auth-card" ref={cardRef}>
        {/* Logo */}
        <div className="auth-logo">
          <span className="auth-logo-icon" ref={logoRef}>❤️</span>
          <h1 className="auth-logo-title">Únete a Sumac Sonqo</h1>
          <p className="auth-logo-subtitle">Crea tu cuenta para participar en la comunidad</p>
        </div>

        {/* Error */}
        {error && (
          <div className="alert alert-error" style={{ marginBottom: 'var(--space-5)' }} ref={errorRef}>
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        {/* Formulario */}
        <form className="auth-form" onSubmit={handleSubmit} noValidate ref={formRef}>
          {/* Nombre y Apellido en columnas */}
          <div className="auth-form-row two-cols">
            <div className="form-group">
              <label className="form-label" htmlFor="first_name">Nombre</label>
              <div style={{ position: 'relative' }}>
                <User size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-light)' }} />
                <input
                  id="first_name" name="first_name" type="text"
                  autoComplete="given-name" placeholder="Gabriel"
                  className="form-input"
                  style={{ paddingLeft: '36px' }}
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
              <Mail size={18} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-light)' }} />
              <input
                id="email" name="email" type="email"
                autoComplete="email" placeholder="tu@email.com"
                className="form-input" style={{ paddingLeft: '42px' }}
                value={form.email} onChange={handleChange} disabled={loading}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="password">Contraseña</label>
            <div style={{ position: 'relative' }}>
              <Lock size={18} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-light)' }} />
              <input
                id="password" name="password"
                type={showPass ? 'text' : 'password'}
                autoComplete="new-password" placeholder="Mínimo 6 caracteres"
                className="form-input" style={{ paddingLeft: '42px', paddingRight: '42px' }}
                value={form.password} onChange={handleChange} disabled={loading}
              />
              <button
                type="button"
                onClick={handleTogglePassword}
                style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--color-text-light)', padding: '4px', cursor: 'pointer' }}
                aria-label={showPass ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                ref={toggleRef}
              >
                {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            <span className="form-help">Mínimo 6 caracteres</span>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="confirmPassword">Confirmar contraseña</label>
            <div style={{ position: 'relative' }}>
              <Lock size={18} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-light)' }} />
              <input
                id="confirmPassword" name="confirmPassword"
                type={showPass ? 'text' : 'password'}
                autoComplete="new-password" placeholder="Repite tu contraseña"
                className={`form-input${form.confirmPassword && form.password !== form.confirmPassword ? ' error' : ''}`}
                style={{ paddingLeft: '42px' }}
                value={form.confirmPassword} onChange={handleChange} disabled={loading}
              />
            </div>
            {form.confirmPassword && form.password !== form.confirmPassword && (
              <span className="form-error">Las contraseñas no coinciden</span>
            )}
          </div>

          <button
            type="submit"
            id="register-submit"
            className="btn btn-primary btn-full btn-lg"
            disabled={loading}
          >
            {loading ? (
              <><div className="spinner spinner-sm" style={{ borderColor: 'rgba(255,255,255,0.3)', borderTopColor: '#fff' }} /> Creando cuenta...</>
            ) : 'Crear mi cuenta'}
          </button>
        </form>

        <div className="auth-footer">
          ¿Ya tienes cuenta?{' '}
          <Link to="/login">Inicia sesión aquí</Link>
        </div>
      </div>
    </div>
  );
}
