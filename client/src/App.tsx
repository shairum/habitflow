import { BrowserRouter, Route, Routes } from 'react-router-dom';

import { ProtectedRoute, PublicOnlyRoute } from './components/auth/RouteGuards';
import { AppLayout } from './components/layout/AppLayout';
import { HabitFormModal } from './components/habits/HabitFormModal';
import { AchievementsModal } from './components/profile/AchievementsModal';
import { ProfileEditModal } from './components/profile/ProfileEditModal';
import { useTheme } from './hooks/useTheme';
import DashboardPage from './pages/DashboardPage';
import HabitDetailPage from './pages/HabitDetailPage';
import HabitsPage from './pages/HabitsPage';
import LoginPage from './pages/LoginPage';
import NotFoundPage from './pages/NotFoundPage';
import ProfilePage from './pages/ProfilePage';
import RegisterPage from './pages/RegisterPage';
import SettingsPage from './pages/SettingsPage';
import StatsPage from './pages/StatsPage';

export default function App() {
  useTheme();

  return (
    <BrowserRouter>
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
    </BrowserRouter>
  );
}
