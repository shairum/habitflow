import { Flame, Trophy } from '@phosphor-icons/react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';

import { useHabits } from '../../hooks/useHabits';
import { QueryState } from '../ui/QueryState';
import { buttonClass } from '../ui/buttonStyles';

export function StreakSummaryCard() {
  const { t } = useTranslation();
  const habitsQuery = useHabits({
    page: 1,
    limit: 50,
    status: 'active',
    sort: 'streak_desc',
  });
  const habits = habitsQuery.data?.items ?? [];
  const current = habits.reduce((best, habit) => Math.max(best, habit.streak), 0);
  const best = habits.reduce((value, habit) => Math.max(value, habit.bestStreak), 0);

  return (
    <section className="rounded-card border border-neutral-200 bg-white p-5 shadow-card dark:border-neutral-800 dark:bg-surface-container">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold">{t('stats.streaks')}</h2>
          <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
            {t('stats.streaksHint')}
          </p>
        </div>
        <Link to="/habits" className={buttonClass('secondary', 'h-9 px-3 text-xs')}>
          {t('stats.openHabits')}
        </Link>
      </div>
      <QueryState
        isLoading={habitsQuery.isLoading}
        isError={habitsQuery.isError}
        onRetry={() => void habitsQuery.refetch()}
        rows={1}
      >
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div className="rounded-control bg-neutral-50 p-4 dark:bg-neutral-800/50">
            <Flame size={20} className="text-warning-600" aria-hidden="true" />
            <p className="mt-3 text-2xl font-bold">{current}</p>
            <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
              {t('stats.currentStreak')}
            </p>
          </div>
          <div className="rounded-control bg-neutral-50 p-4 dark:bg-neutral-800/50">
            <Trophy size={20} className="text-warning-600" aria-hidden="true" />
            <p className="mt-3 text-2xl font-bold">{best}</p>
            <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
              {t('stats.bestStreak')}
            </p>
          </div>
        </div>
      </QueryState>
    </section>
  );
}
