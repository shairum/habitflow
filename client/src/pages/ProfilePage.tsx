import {
  ChartLineUp,
  CheckCircle,
  Fire,
  GearSix,
  Medal,
  PencilSimple,
  Trophy,
} from '@phosphor-icons/react';
import { useTranslation } from 'react-i18next';
import { Link, Outlet } from 'react-router-dom';

import { Avatar } from '../components/layout/Avatar';
import { AchievementItem } from '../components/profile/AchievementItem';
import { buttonClass } from '../components/ui/buttonStyles';
import { PageHeader } from '../components/ui/PageHeader';
import { QueryState } from '../components/ui/QueryState';
import { useAchievements, useRecentAchievements } from '../hooks/useAchievements';
import { useAuth } from '../hooks/useAuth';
import { useHabits } from '../hooks/useHabits';

export default function ProfilePage() {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const locale = i18n.language === 'en' ? 'en-US' : 'ru-RU';
  const timeZone = user?.timezone ?? 'Europe/Moscow';
  const achievementsQuery = useAchievements();
  const recentQuery = useRecentAchievements();
  const habitsQuery = useHabits({
    page: 1,
    limit: 50,
    status: 'all',
    sort: 'createdAt_desc',
  });
  const memberSince = user?.createdAt
    ? new Intl.DateTimeFormat(locale, {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        timeZone,
      }).format(new Date(user.createdAt))
    : '—';
  const unlocked = achievementsQuery.data?.filter((item) => item.unlocked).length ?? 0;
  const totalAchievements = achievementsQuery.data?.length ?? 37;
  const habits = habitsQuery.data?.items ?? [];
  const totalDone = habits.reduce((sum, habit) => sum + habit.totalDone, 0);
  const bestStreak = habits.reduce((best, habit) => Math.max(best, habit.bestStreak), 0);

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
          <div className="min-w-0 flex-1">
            <h2 className="text-xl font-bold tracking-tight">
              {user?.displayName ?? t('common.appName')}
            </h2>
            <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
              {user?.username ? `@${user.username}` : 'Telegram'}
            </p>
            <p className="mt-3 text-xs text-neutral-400 dark:text-neutral-500">
              {t('profile.memberSince', { date: memberSince })}
            </p>
          </div>
          <Link to="/profile/edit" className={buttonClass('secondary')}>
            <PencilSimple size={16} aria-hidden="true" />
            {t('profile.edit')}
          </Link>
        </div>
      </section>

      <section className="rounded-card border border-neutral-200 bg-white p-5 shadow-card dark:border-neutral-800 dark:bg-surface-container">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 text-base font-semibold">
              <Medal size={19} className="text-warning-600" aria-hidden="true" />
              {t('profile.achievements')}
            </h2>
            <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
              {achievementsQuery.isLoading
                ? t('common.loading')
                : t('profile.unlockedCount', {
                    unlocked,
                    total: totalAchievements,
                  })}
            </p>
          </div>
          <span className="text-lg font-bold text-primary-600 dark:text-primary-300">
            {achievementsQuery.isLoading ? '—' : `${unlocked} / ${totalAchievements}`}
          </span>
        </div>

        <div className="mt-4">
          <QueryState
            isLoading={recentQuery.isLoading}
            isError={recentQuery.isError}
            onRetry={() => void recentQuery.refetch()}
            rows={3}
          >
            <div className="grid gap-2 sm:grid-cols-2">
              {(recentQuery.data ?? []).map((item) => (
                <AchievementItem key={item.id} state={item} timeZone={timeZone} />
              ))}
            </div>
          </QueryState>
        </div>
        <div className="mt-4 text-center">
          <Link
            to="/profile/achievements"
            className="text-sm font-semibold text-primary-600 hover:underline dark:text-primary-300"
          >
            {t('profile.viewAll')}
          </Link>
        </div>
      </section>

      <section className="rounded-card border border-neutral-200 bg-white p-5 shadow-card dark:border-neutral-800 dark:bg-surface-container">
        <div>
          <h2 className="text-base font-semibold">{t('profile.activity')}</h2>
          <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
            {t('profile.activitySubtitle')}
          </p>
        </div>
        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          <QueryState
            isLoading={habitsQuery.isLoading}
            isError={habitsQuery.isError}
            onRetry={() => void habitsQuery.refetch()}
            rows={1}
          >
            <div className="contents">
              <ActivityBlock
                icon={ChartLineUp}
                label={t('profile.totalHabits')}
                value={habitsQuery.data?.total ?? 0}
              />
              <ActivityBlock
                icon={CheckCircle}
                label={t('profile.completions')}
                value={totalDone}
              />
              <ActivityBlock icon={Trophy} label={t('profile.bestStreak')} value={bestStreak} />
            </div>
          </QueryState>
        </div>
      </section>

      <section className="rounded-card border border-neutral-200 bg-white p-5 shadow-card dark:border-neutral-800 dark:bg-surface-container">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold">{t('profile.account')}</h2>
            <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
              {t('profile.accountSubtitle')}
            </p>
          </div>
          <Link
            to="/settings"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary-600 hover:underline dark:text-primary-300"
          >
            <GearSix size={16} aria-hidden="true" />
            {t('profile.settings')}
          </Link>
        </div>
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <AccountBlock
            label={t('profile.telegramProfile')}
            value={user?.username ? `@${user.username}` : (user?.displayName ?? '—')}
          />
          <AccountBlock label={t('profile.registrationDate')} value={memberSince} />
          <AccountBlock label={t('profile.timezone')} value={user?.timezone ?? '—'} />
          <AccountBlock
            label={t('profile.language')}
            value={user?.language === 'en' ? t('settings.languageEn') : t('settings.languageRu')}
          />
        </div>
      </section>

      <Outlet />
    </div>
  );
}

function ActivityBlock({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Fire;
  label: string;
  value: number;
}) {
  return (
    <div className="rounded-control bg-neutral-50 p-4 dark:bg-neutral-800/50">
      <Icon size={19} className="text-primary-500" aria-hidden="true" />
      <p className="mt-3 text-2xl font-bold">{value}</p>
      <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">{label}</p>
    </div>
  );
}

function AccountBlock({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-control border border-neutral-100 p-3 dark:border-neutral-800">
      <p className="text-xs text-neutral-400 dark:text-neutral-500">{label}</p>
      <p className="mt-1 truncate text-sm font-semibold text-neutral-800 dark:text-neutral-100">
        {value}
      </p>
    </div>
  );
}
