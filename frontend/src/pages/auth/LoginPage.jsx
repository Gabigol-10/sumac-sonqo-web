import { slideUp, fadeIn, bounce, shake, rotate } from '../../utils/gsap';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { useRef, useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, AlertCircle, CheckCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

// Logo versiones para modo claro/oscuro
import chapelLogoLight from '../../assets/chapel_logo_light.jpg';
import chapelLogoDark from '../../assets/chapel_logo_dark.jpg';
import { useTheme } from '../../hooks/useTheme';

export default function LoginPage() {
  const { login } = useAuth();
  const location  = useLocation();

  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);

  // Mensaje de bienvenida post-registro
  const justRegistered = location.state?.registered;

  // Refs para animaciones
  const cardRef = useRef(null);
  const logoRef = useRef(null);
  const formRef = useRef(null);
  const errorRef = useRef(null);
  const successRef = useRef(null);
  const toggleRef = useRef(null);

  const prefersReducedMotion = useReducedMotion();
  const { theme } = useTheme();

  // Animación de entrada
  useEffect(() => {
    if (prefersReducedMotion) return;

    // Animar card
    slideUp(cardRef.current, { duration: 0.6, distance: 40 });
    
    // Animar logo con delay
    bounce(logoRef.current, { delay: 0.3 });

    // Animar formulario
    fadeIn(formRef.current, { delay: 0.4, duration: 0.5 });
  }, [prefersReducedMotion]);

  // Animar errores
  useEffect(() => {
    if (error && errorRef.current && !prefersReducedMotion) {
      shake(errorRef.current);
    }
  }, [error, prefersReducedMotion]);

  // Animar mensaje de éxito post-registro
  useEffect(() => {
    if (justRegistered && successRef.current && !prefersReducedMotion) {
      slideUp(successRef.current, { duration: 0.4 });
    }
  }, [justRegistered, prefersReducedMotion]);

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
    <div className="auth-page animated-gradient-bg">
      <div className="auth-card" ref={cardRef}>
        {/* Logo */}
        <div className="auth-logo" style={{ marginBottom: 'var(--space-6)' }} ref={logoRef}>
          <img
            src={theme === 'dark' ? chapelLogoDark : chapelLogoLight}
            alt="Sumac Sonqo - Nuestra Señora de la Solidaridad"
            className="login-logo"
          />
          <h1 className="auth-logo-title">Sumac Sonqo</h1>
          <p className="auth-logo-subtitle">Bienvenido de nuevo a la comunidad</p>
        </div>

        {/* Banner post-registro */}
        {justRegistered && (
          <div className="alert alert-success" style={{ marginBottom: 'var(--space-5)' }} ref={successRef}>
            <CheckCircle size={18} />
            <span>¡Registro exitoso! Ahora inicia sesión para unirte a la comunidad.</span>
          </div>
        )}



        {/* Error */}
        {error && (
          <div className="alert alert-error" style={{ marginBottom: 'var(--space-5)' }} ref={errorRef}>
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        {/* Formulario */}
        <form className="auth-form" onSubmit={handleSubmit} noValidate ref={formRef}>
          <div className="form-group">
            <label className="form-label" htmlFor="email">Correo electrónico</label>
            <div style={{ position: 'relative' }}>
              <Mail size={18} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-light)' }} />
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="tu@email.com"
                className={`form-input${error ? ' error' : ''}`}
                style={{ paddingLeft: '42px' }}
                value={form.email}
                onChange={handleChange}
                disabled={loading}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="password">Contraseña</label>
            <div style={{ position: 'relative' }}>
              <Lock size={18} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-light)' }} />
              <input
                id="password"
                name="password"
                type={showPass ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder="Tu contraseña"
                className={`form-input${error ? ' error' : ''}`}
                style={{ paddingLeft: '42px', paddingRight: '42px' }}
                value={form.password}
                onChange={handleChange}
                disabled={loading}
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
          </div>

          <button
            type="submit"
            id="login-submit"
            className="btn btn-primary btn-full btn-lg"
            disabled={loading}
          >
            {loading ? (
              <><div className="spinner spinner-sm" style={{ borderColor: 'rgba(255,255,255,0.3)', borderTopColor: '#fff' }} /> Iniciando sesión...</>
            ) : 'Iniciar Sesión'}
          </button>
        </form>

        <div className="auth-footer">
          ¿Aún no tienes cuenta?{' '}
          <Link to="/registro">Únete a la comunidad</Link>
        </div>
      </div>
    </div>
  );
}
