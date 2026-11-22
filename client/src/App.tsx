import { lazy, Suspense } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';

import { ProtectedRoute, PublicOnlyRoute, FullPageLoader } from './components/auth/RouteGuards';
import { AppLayout } from './components/layout/AppLayout';
import { HabitFormModal } from './components/habits/HabitFormModal';
import { AchievementsModal } from './components/profile/AchievementsModal';
import { ProfileEditModal } from './components/profile/ProfileEditModal';
import { useTheme } from './hooks/useTheme';

const DashboardPage = lazy(() => import('./pages/DashboardPage'));
const HabitDetailPage = lazy(() => import('./pages/HabitDetailPage'));
const HabitsPage = lazy(() => import('./pages/HabitsPage'));
const LoginPage = lazy(() => import('./pages/LoginPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));
const ProfilePage = lazy(() => import('./pages/ProfilePage'));
const RegisterPage = lazy(() => import('./pages/RegisterPage'));
const SettingsPage = lazy(() => import('./pages/SettingsPage'));
const StatsPage = lazy(() => import('./pages/StatsPage'));

export default function App() {
  useTheme();

  return (
    <BrowserRouter>
      <Suspense fallback={<FullPageLoader />}>
        <Routes>
          <Route
            path="/register"
            element={
              <PublicOnlyRoute>
                <RegisterPage />
              </PublicOnlyRoute>
            }
          />
          <Route
            path="/login"
            element={
              <PublicOnlyRoute>
                <LoginPage />
              </PublicOnlyRoute>
            }
          />

          <Route
            element={
              <ProtectedRoute>
                <AppLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<DashboardPage />} />
            <Route path="habits" element={<HabitsPage />}>
              <Route path="new" element={<HabitFormModal />} />
            </Route>
            <Route path="habits/:id" element={<HabitDetailPage />}>
              <Route path="edit" element={<HabitFormModal />} />
            </Route>
            <Route path="stats" element={<StatsPage />} />
            <Route path="profile" element={<ProfilePage />}>
              <Route path="edit" element={<ProfileEditModal />} />
              <Route path="achievements" element={<AchievementsModal />} />
            </Route>
            <Route path="settings" element={<SettingsPage />} />
          </Route>

          <Route path="/404" element={<NotFoundPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
