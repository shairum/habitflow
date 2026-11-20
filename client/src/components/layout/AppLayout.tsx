import { Link, Outlet } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import { useAuth } from '../../hooks/useAuth';
import { ProfileSetupModal } from '../auth/ProfileSetupModal';
import { Avatar } from './Avatar';
import { BottomNav } from './BottomNav';
import { Logo } from './Logo';
import { Sidebar } from './Sidebar';

export function AppLayout() {
  const { t } = useTranslation();
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-900 dark:bg-surface-low dark:text-neutral-100">
      <Sidebar />

      <div className="md:pl-60">
        <header className="flex h-16 items-center justify-between border-b border-neutral-200 bg-white px-4 md:hidden dark:border-neutral-800 dark:bg-surface-dark">
          <Logo />
          <Link
            to="/profile"
            className="rounded-full focus-visible:outline-offset-4"
            aria-label={t('nav.profile')}
          >
            <Avatar name={user?.displayName ?? '?'} size="sm" />
          </Link>
        </header>

        <main className="mx-auto w-full max-w-6xl px-4 pb-28 pt-6 md:px-8 md:pb-12 md:pt-8">
          <Outlet />
        </main>
      </div>

      <BottomNav />
      <ProfileSetupModal />
    </div>
  );
}
