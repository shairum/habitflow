import { useTranslation } from 'react-i18next';
import { NavLink } from 'react-router-dom';

import { navigationItems } from './navigation';

export function BottomNav() {
  const { t } = useTranslation();

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 border-t border-neutral-200 bg-white/95 px-2 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden dark:border-neutral-800 dark:bg-surface-dark/95"
      aria-label="Mobile navigation"
    >
      <div className="grid grid-cols-5">
        {navigationItems.map(({ to, labelKey, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex flex-col items-center gap-1 px-1 py-2 text-[10px] font-semibold transition ${
                isActive
                  ? 'text-primary-600 dark:text-primary-300'
                  : 'text-neutral-400 hover:text-neutral-700 dark:text-neutral-500 dark:hover:text-neutral-200'
              }`
            }
          >
            <Icon size={21} weight="duotone" aria-hidden="true" />
            <span className="max-w-full truncate">{t(labelKey)}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
