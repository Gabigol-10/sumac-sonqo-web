import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';

// Auth pages (públicas)
import LoginPage    from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';

// Protected pages
import DashboardPage       from './pages/dashboard/DashboardPage';
import ProfilePage         from './pages/profile/ProfilePage';
import EncountersPage      from './pages/encounters/EncountersPage';
import EncounterDetailPage from './pages/encounters/EncounterDetailPage';
import MyActivitiesPage    from './pages/activities/MyActivitiesPage';
import AttendancePage      from './pages/attendance/AttendancePage';
import ReflectionsPage     from './pages/reflections/ReflectionsPage';
import SurveysPage         from './pages/surveys/SurveysPage';
import CommunityPage       from './pages/community/CommunityPage';
import NotFoundPage        from './pages/errors/NotFoundPage';
import UnauthorizedPage    from './pages/errors/UnauthorizedPage';

// Admin pages
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminUsersPage from './pages/admin/AdminUsersPage';
import AdminEncountersPage from './pages/admin/AdminEncountersPage';
import AdminActivitiesPage from './pages/admin/AdminActivitiesPage';
import AdminAttendancePage from './pages/admin/AdminAttendancePage';
import AdminReflectionsPage from './pages/admin/AdminReflectionsPage';
import AdminSurveysPage from './pages/admin/AdminSurveysPage';
import AdminCommunityPage from './pages/admin/AdminCommunityPage';

// Route guards
import PrivateRoute from './components/routes/PrivateRoute';
import AdminRoute   from './components/routes/AdminRoute';

// Layout
import MainLayout from './components/layout/MainLayout';

export default function App() {
  const { user, loading } = useAuth();

  // Pantalla de carga global mientras se verifica la cookie inicial
  if (loading) {
    return (
      <div className="loading-screen">
        <span className="loading-screen-heart">❤️</span>
        <p className="loading-screen-text">Cargando Sumac Sonqo...</p>
      </div>
    );
  }

  return (
    <Routes>
      {/* ─── Rutas Públicas ─────────────────────────────────── */}
      <Route path="/login"    element={!user ? <LoginPage />    : <Navigate to="/dashboard" replace />} />
      <Route path="/registro" element={!user ? <RegisterPage /> : <Navigate to="/dashboard" replace />} />

      {/* ─── Rutas Privadas (sesión requerida) ──────────────── */}
      <Route
        path="/dashboard"
        element={
          <PrivateRoute>
            <MainLayout>
              <DashboardPage />
            </MainLayout>
          </PrivateRoute>
        }
      />
      <Route
        path="/perfil"
        element={
          <PrivateRoute>
            <MainLayout>
              <ProfilePage />
            </MainLayout>
          </PrivateRoute>
        }
      />
      <Route
        path="/encuentros"
        element={
          <PrivateRoute>
            <MainLayout>
              <EncountersPage />
            </MainLayout>
          </PrivateRoute>
        }
      />
      <Route
        path="/encuentros/:id"
        element={
          <PrivateRoute>
            <MainLayout>
              <EncounterDetailPage />
            </MainLayout>
          </PrivateRoute>
        }
      />
      <Route
        path="/actividades"
        element={
          <PrivateRoute>
            <MainLayout>
              <MyActivitiesPage />
            </MainLayout>
          </PrivateRoute>
        }
      />
      <Route
        path="/asistencia"
        element={
          <PrivateRoute>
            <MainLayout>
              <AttendancePage />
            </MainLayout>
          </PrivateRoute>
        }
      />
      <Route
        path="/reflexiones"
        element={
          <PrivateRoute>
            <MainLayout>
              <ReflectionsPage />
            </MainLayout>
          </PrivateRoute>
        }
      />
      <Route
        path="/encuestas"
        element={
          <PrivateRoute>
            <MainLayout>
              <SurveysPage />
            </MainLayout>
          </PrivateRoute>
        }
      />
      <Route
        path="/comunidad"
        element={
          <PrivateRoute>
            <MainLayout>
              <CommunityPage />
            </MainLayout>
          </PrivateRoute>
        }
      />

      {/* ─── Rutas Admin (solo ADMIN) ────────────────────── */}
      <Route
        path="/admin/dashboard"
        element={
          <AdminRoute>
            <MainLayout>
              <AdminDashboard />
            </MainLayout>
          </AdminRoute>
        }
      />
      <Route
        path="/admin/usuarios"
        element={
          <AdminRoute>
            <MainLayout>
              <AdminUsersPage />
            </MainLayout>
          </AdminRoute>
        }
      />
      <Route
        path="/admin/encuentros"
        element={
          <AdminRoute>
            <MainLayout>
              <AdminEncountersPage />
            </MainLayout>
          </AdminRoute>
        }
      />
      <Route
        path="/admin/actividades"
        element={
          <AdminRoute>
            <MainLayout>
              <AdminActivitiesPage />
            </MainLayout>
          </AdminRoute>
        }
      />
      <Route
        path="/admin/asistencia"
        element={
          <AdminRoute>
            <MainLayout>
              <AdminAttendancePage />
            </MainLayout>
          </AdminRoute>
        }
      />
      <Route
        path="/admin/reflexiones"
        element={
          <AdminRoute>
            <MainLayout>
              <AdminReflectionsPage />
            </MainLayout>
          </AdminRoute>
        }
      />
      <Route
        path="/admin/encuestas"
        element={
          <AdminRoute>
            <MainLayout>
              <AdminSurveysPage />
            </MainLayout>
          </AdminRoute>
        }
      />
      <Route
        path="/admin/comunidad"
        element={
          <AdminRoute>
            <MainLayout>
              <AdminCommunityPage />
            </MainLayout>
          </AdminRoute>
        }
      />

      {/* ─── Errores ────────────────────────────────────────── */}
      <Route path="/unauthorized" element={<UnauthorizedPage />} />

      {/* ─── Redirecciones por defecto ───────────────────────  */}
      <Route path="/" element={<Navigate to={user ? '/dashboard' : '/login'} replace />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
