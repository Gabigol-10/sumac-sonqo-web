import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { Suspense, lazy } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import AndeanHeart from './components/common/AndeanHeart';

// Auth pages (public)
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';

// Protected pages (lazy-loaded para code splitting)
const DashboardPage = lazy(() => import('./pages/dashboard/DashboardPage'));
const ProfilePage = lazy(() => import('./pages/profile/ProfilePage'));
const EncountersPage = lazy(() => import('./pages/encounters/EncountersPage'));
const EncounterDetailPage = lazy(() => import('./pages/encounters/EncounterDetailPage'));
const MyActivitiesPage = lazy(() => import('./pages/activities/MyActivitiesPage'));
const AttendancePage = lazy(() => import('./pages/attendance/AttendancePage'));
const ReflectionsPage = lazy(() => import('./pages/reflections/ReflectionsPage'));
const SurveysPage = lazy(() => import('./pages/surveys/SurveysPage'));
const CommunityPage = lazy(() => import('./pages/community/CommunityPage'));
const NotFoundPage = lazy(() => import('./pages/errors/NotFoundPage'));
const UnauthorizedPage = lazy(() => import('./pages/errors/UnauthorizedPage'));

// Admin pages (lazy-loaded: solo se descargan para administradores)
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'));
const AdminUsersPage = lazy(() => import('./pages/admin/AdminUsersPage'));
const AdminEncountersPage = lazy(() => import('./pages/admin/AdminEncountersPage'));
const AdminActivitiesPage = lazy(() => import('./pages/admin/AdminActivitiesPage'));
const AdminAttendancePage = lazy(() => import('./pages/admin/AdminAttendancePage'));
const AdminReflectionsPage = lazy(() => import('./pages/admin/AdminReflectionsPage'));
const AdminSurveysPage = lazy(() => import('./pages/admin/AdminSurveysPage'));
const AdminCommunityPage = lazy(() => import('./pages/admin/AdminCommunityPage'));

// Route guards
import PrivateRoute from './components/routes/PrivateRoute';
import AdminRoute from './components/routes/AdminRoute';

// Layout
import MainLayout from './components/layout/MainLayout';

function PageFallback() {
  return (
    <div className="loading-screen">
      <span className="loading-screen-heart">
        <AndeanHeart size={56} variant="duotone" animated />
      </span>
      <p className="loading-screen-text">Cargando...</p>
    </div>
  );
}

export default function App() {
  const { user, loading } = useAuth();
  const location = useLocation();
  const prefersReduced = useReducedMotion();

  // Global loading screen while auth checks
  if (loading) {
    return (
      <div className="loading-screen">
        <span className="loading-screen-heart">
          <AndeanHeart size={64} variant="duotone" animated />
        </span>
        <p className="loading-screen-text">Cargando Sumac Sonqo...</p>
      </div>
    );
  }

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={location.pathname}
        className="page-transition-wrapper"
        initial={prefersReduced ? false : { opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        exit={prefersReduced ? undefined : { opacity: 0, y: -8 }}
        transition={{ duration: 0.28, ease: 'easeOut' }}
      >
        <Suspense fallback={<PageFallback />}>
          <Routes location={location}>
            {/* Public routes */}
            <Route path="/login" element={!user ? <LoginPage /> : <Navigate to="/dashboard" replace />} />
            <Route path="/registro" element={!user ? <RegisterPage /> : <Navigate to="/dashboard" replace />} />

            {/* Protected routes */}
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

            {/* Admin routes */}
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

            {/* Error routes */}
            <Route path="/unauthorized" element={<UnauthorizedPage />} />
            <Route path="/" element={<Navigate to={user ? '/dashboard' : '/login'} replace />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </motion.div>
    </AnimatePresence>
  );
}
