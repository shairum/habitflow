import { Medal, PencilSimple } from '@phosphor-icons/react';
import { useTranslation } from 'react-i18next';
import { Link, Outlet } from 'react-router-dom';

import { PageHeader } from '../components/ui/PageHeader';
import { buttonClass } from '../components/ui/buttonStyles';
import { Avatar } from '../components/layout/Avatar';
import { useAuth } from '../hooks/useAuth';

export default function ProfilePage() {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const memberSince = user?.createdAt
    ? new Intl.DateTimeFormat(i18n.language === 'en' ? 'en-US' : 'ru-RU', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }).format(new Date(user.createdAt))
    : '—';

  return (
    <div className="space-y-6">
      <PageHeader
        title={t('profile.title')}
        description={t('profile.subtitle')}
        actions={
          <Link to="/profile/edit" className={buttonClass('secondary')}>
            <PencilSimple size={16} aria-hidden="true" />
            {t('profile.edit')}
          </Link>
        }
      />

      <section className="rounded-card border border-neutral-200 bg-white p-6 shadow-card dark:border-neutral-800 dark:bg-surface-container">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <Avatar name={user?.displayName ?? '?'} size="lg" />
          <div className="min-w-0">
            <h2 className="text-xl font-bold tracking-tight">
              {user?.displayName ?? t('common.appName')}
            </h2>
            <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
              @{user?.username ?? 'habitflow'}
            </p>
            <p className="mt-3 text-xs text-neutral-400 dark:text-neutral-500">
              {t('profile.memberSince', { date: memberSince })}
            </p>
          </div>
        </div>
      </section>

      <section className="rounded-card border border-neutral-200 bg-white p-6 shadow-card dark:border-neutral-800 dark:bg-surface-container">
        <div className="flex items-start gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-control bg-warning-100 text-warning-700 dark:bg-warning-700/20 dark:text-warning-100">
            <Medal size={22} weight="duotone" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-base font-semibold">{t('profile.achievements')}</h2>
            <p className="mt-1 text-sm leading-6 text-neutral-500 dark:text-neutral-400">
              {t('profile.achievementsText')}
            </p>
          </div>
        </div>
      </section>

      <Outlet />
    </div>
  );
}
