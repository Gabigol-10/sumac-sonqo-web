import axios from 'axios';

/**
 * Cliente Axios global para Sumac Sonqo ❤️
 * - baseURL apuntando a VITE_API_URL (nunca hardcodeado)
 * - withCredentials: true para enviar automáticamente la cookie HttpOnly access_token
 * - Interceptor de respuesta que detecta 401 durante navegación activa
 *   y limpia la sesión sin producir bucles sobre la llamada inicial /auth/me
 */

const axiosClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

// ─── Interceptor de Respuesta 401 ───────────────────────────
// Se inyecta desde AuthContext para evitar dependencia circular.
// El contexto llama a axiosClient.setupInterceptor(clearUser, navigate)
// una sola vez al montar el AuthProvider.
let _interceptorId = null;

axiosClient.setupInterceptor = (clearUser, navigateFn) => {
  // Limpiar interceptor previo si existe (evita duplicados en HMR)
  if (_interceptorId !== null) {
    axiosClient.interceptors.response.eject(_interceptorId);
  }

  _interceptorId = axiosClient.interceptors.response.use(
    // Respuesta exitosa: la pasamos sin modificar
    (response) => response,

    // Error: revisamos si es un 401
    (error) => {
      const status = error.response?.status;
      const requestUrl = error.config?.url ?? '';

      // Excluimos /auth/me: un 401 ahí es comportamiento esperado
      // cuando simplemente no hay sesión activa. No redirigimos.
      const isCheckAuth = requestUrl.includes('/auth/me');

      if (status === 401 && !isCheckAuth) {
        // La sesión expiró mientras el usuario navegaba.
        // 1. Limpiamos el estado local del AuthContext
        clearUser();
        // 2. Redirigimos a /login conservando la ruta actual
        const currentPath = window.location.pathname;
        navigateFn(
          `/login?from=${encodeURIComponent(currentPath)}`,
          { replace: true }
        );
      }

      return Promise.reject(error);
    }
  );
};

export default axiosClient;
