import { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import axiosClient from '../api/axiosClient';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser]       = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate              = useNavigate();

  // Ref para exponer clearUser al interceptor de Axios sin recrearlo
  const clearUser = useCallback(() => setUser(null), []);

  // Configurar interceptor 401 una sola vez al montar el Provider
  useEffect(() => {
    axiosClient.setupInterceptor(clearUser, navigate);
  }, [clearUser, navigate]);

  // ─── Verificación inicial de sesión ──────────────────────
  // Se ejecuta al cargar la app. Si hay cookie válida, obtiene el usuario.
  // Un 401 aquí simplemente significa "no hay sesión" — no redirige.
  const checkAuth = useCallback(async () => {
    try {
      const res = await axiosClient.get('/auth/me');
      setUser(res.data);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  // ─── Login ───────────────────────────────────────────────
  const login = async (email, password) => {
    await axiosClient.post('/auth/login', { email, password });
    // Después del login el backend envía la cookie; obtenemos el usuario
    const res = await axiosClient.get('/auth/me');
    setUser(res.data);
    navigate('/dashboard', { replace: true });
  };

  // ─── Registro ────────────────────────────────────────────
  // Redirige a /login tras el registro exitoso (sin auto-login).
  // La comunidad es cerrada; el participante inicia sesión manualmente.
  const register = async (userData) => {
    await axiosClient.post('/auth/register', userData);
    navigate('/login', {
      replace: true,
      state: { registered: true },
    });
  };

  // ─── Logout ──────────────────────────────────────────────
  const logout = async () => {
    try {
      await axiosClient.post('/auth/logout');
    } finally {
      setUser(null);
      navigate('/login', { replace: true });
    }
  };

  // ─── Actualizar Perfil ────────────────────────────────────
  const updateProfile = async (data) => {
    const res = await axiosClient.put('/auth/profile', data);
    setUser(res.data);
    return res.data;
  };

  // ─── Helpers de Rol ──────────────────────────────────────
  const isAdmin = user?.role === 'ADMIN';

  const value = {
    user,
    loading,
    isAdmin,
    login,
    register,
    logout,
    updateProfile,
    checkAuth,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de <AuthProvider>');
  return ctx;
}
