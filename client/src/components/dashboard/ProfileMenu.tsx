import { CaretDown, GearSix, SignOut, UserCircle } from '@phosphor-icons/react';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router-dom';

import { useAuth } from '../../hooks/useAuth';
import { Avatar } from '../layout/Avatar';
import { buttonClass } from '../ui/buttonStyles';

export function ProfileMenu() {
  const { t } = useTranslation();
  const { user, logout, isLoggingOut } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  async function handleLogout() {
    setOpen(false);
    await logout();
    navigate('/login', { replace: true });
  }

  return (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="flex h-10 items-center gap-2 rounded-control border border-neutral-200 bg-white px-2.5 text-left transition hover:bg-neutral-50 dark:border-neutral-800 dark:bg-surface-container dark:hover:bg-neutral-800"
        aria-expanded={open}
        aria-haspopup="menu"
      >
        <Avatar name={user?.displayName ?? '?'} size="sm" />
        <span className="hidden max-w-28 truncate text-sm font-semibold sm:block">
          {user?.displayName ?? t('common.appName')}
        </span>
        <CaretDown size={14} className="text-neutral-400" aria-hidden="true" />
      </button>

      {open ? (
        <div
          className="absolute right-0 z-30 mt-2 w-52 overflow-hidden rounded-card border border-neutral-200 bg-white p-1.5 shadow-pop dark:border-neutral-700 dark:bg-surface-container"
          role="menu"
        >
          <div className="border-b border-neutral-100 px-2.5 py-2 dark:border-neutral-800">
            <p className="truncate text-sm font-semibold">{user?.displayName}</p>
            <p className="truncate text-xs text-neutral-500 dark:text-neutral-400">
              @{user?.username ?? 'habitflow'}
            </p>
          </div>
          <Link
            to="/profile"
            onClick={() => setOpen(false)}
            className={buttonClass('ghost', 'mt-1 w-full justify-start px-2.5 text-sm')}
            role="menuitem"
          >
            <UserCircle size={17} aria-hidden="true" />
            {t('nav.profile')}
          </Link>
          <Link
            to="/settings"
            onClick={() => setOpen(false)}
            className={buttonClass('ghost', 'w-full justify-start px-2.5 text-sm')}
            role="menuitem"
          >
            <GearSix size={17} aria-hidden="true" />
            {t('nav.settings')}
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            disabled={isLoggingOut}
            className={buttonClass(
              'ghost',
              'w-full justify-start px-2.5 text-sm text-danger-600 dark:text-danger-300',
            )}
            role="menuitem"
          >
            <SignOut size={17} aria-hidden="true" />
            {isLoggingOut ? t('common.loading') : t('common.logout')}
          </button>
        </div>
      ) : null}
    </div>
  );
}
