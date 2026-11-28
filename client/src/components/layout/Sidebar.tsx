import { SignOut } from '@phosphor-icons/react';
import { useTranslation } from 'react-i18next';
import { NavLink, useNavigate } from 'react-router-dom';

import { useAuth } from '../../hooks/useAuth';
import { Avatar } from './Avatar';
import { Logo } from './Logo';
import { sidebarNavigationItems } from './navigation';

export function Sidebar() {
  const { t } = useTranslation();
  const { user, logout, isLoggingOut } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate('/login', { replace: true });
  }

  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 flex-col border-r border-neutral-200 bg-white px-4 py-6 md:flex dark:border-neutral-800 dark:bg-surface-dark">
      <div className="px-2">
        <Logo />
      </div>

      <nav className="mt-8 flex flex-1 flex-col gap-1" aria-label="Main navigation">
        {sidebarNavigationItems.map(({ to, labelKey, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-control px-3 py-2.5 text-sm font-semibold transition ${
                isActive
                  ? 'bg-primary-50 text-primary-700 dark:bg-primary-700/30 dark:text-primary-100'
                  : 'text-neutral-500 hover:bg-neutral-50 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-neutral-100'
              }`
            }
          >
            <Icon size={20} weight="duotone" aria-hidden="true" />
            {t(labelKey)}
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-neutral-200 pt-4 dark:border-neutral-800">
        <NavLink
          to="/profile"
          className="flex items-center gap-3 rounded-control px-2 py-2 transition hover:bg-neutral-50 dark:hover:bg-neutral-800"
        >
          <Avatar name={user?.displayName ?? '?'} />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-semibold text-neutral-900 dark:text-neutral-100">
              {user?.displayName ?? t('common.appName')}
            </span>
            <span className="block truncate text-xs text-neutral-500 dark:text-neutral-400">
              @{user?.username ?? 'habitflow'}
            </span>
          </span>
        </NavLink>
        <button
          type="button"
          onClick={handleLogout}
          disabled={isLoggingOut}
          className="mt-1 flex w-full items-center gap-2 rounded-control px-3 py-2 text-xs font-semibold text-neutral-500 transition hover:bg-neutral-50 hover:text-danger-600 disabled:opacity-60 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-danger-300"
        >
          <SignOut size={16} aria-hidden="true" />
          {t('common.logout')}
        </button>
      </div>
    </aside>
  );
}
