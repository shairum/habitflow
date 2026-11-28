import { CaretRight, Check, Flame, Plus } from '@phosphor-icons/react';
import { memo, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';

import { CATEGORY_META } from '../../data/categoryMeta';
import { useTodayHabits, useToggleTodayHabit } from '../../hooks/useDashboard';
import type { TodayHabit } from '../../types/dashboard';
import { formatSchedule } from '../../utils/dashboard';
import { buttonClass } from '../ui/buttonStyles';
import { EmptyState } from '../ui/EmptyState';
import { QueryState } from '../ui/QueryState';

type TodayHabitRowProps = {
  habit: TodayHabit;
  onToggle: (habit: TodayHabit) => void;
};

const TodayHabitRow = memo(function TodayHabitRow({ habit, onToggle }: TodayHabitRowProps) {
  const { t } = useTranslation();
  const category = CATEGORY_META[habit.category] ?? CATEGORY_META.other;
  const CategoryIcon = category.icon;
  const schedule = formatSchedule(habit.daysOfWeek, t);

  return (
    <div className="flex items-center gap-3 rounded-control border border-neutral-100 px-3 py-3 transition hover:border-neutral-200 hover:bg-neutral-50/70 dark:border-neutral-800 dark:hover:border-neutral-700 dark:hover:bg-neutral-800/40">
      <button
        type="button"
        onClick={() => onToggle(habit)}
        aria-pressed={habit.doneToday}
        aria-label={t(habit.doneToday ? 'dashboard.markUndone' : 'dashboard.markDone', {
          title: habit.title,
        })}
        className={`grid h-7 w-7 shrink-0 place-items-center rounded-full border-2 transition ${
          habit.doneToday
            ? 'border-primary-500 bg-primary-500 text-white'
            : 'border-neutral-300 text-transparent hover:border-primary-400 dark:border-neutral-600'
        }`}
      >
        <Check size={15} weight="bold" aria-hidden="true" />
      </button>

      <Link to={`/habits/${habit.id}`} className="min-w-0 flex-1">
        <span
          className={`block truncate text-sm font-semibold ${
            habit.doneToday
              ? 'text-neutral-400 line-through dark:text-neutral-500'
              : 'text-neutral-900 dark:text-neutral-100'
          }`}
        >
          {habit.title}
        </span>
        <span className="mt-0.5 flex min-w-0 items-center gap-1.5 text-xs text-neutral-500 dark:text-neutral-400">
          <span
            className={`inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${category.badgeClass}`}
          >
            <CategoryIcon size={11} weight="fill" aria-hidden="true" />
            {t(`categories.${habit.category}`, { defaultValue: t('categories.other') })}
          </span>
          <span className="truncate">{habit.doneToday ? t('dashboard.doneToday') : schedule}</span>
        </span>
      </Link>

      <span
        className="hidden shrink-0 items-center gap-1 text-xs font-semibold text-warning-700 sm:flex dark:text-warning-500"
        title={t('dashboard.streak', { count: habit.streak })}
      >
        <Flame size={14} weight="fill" aria-hidden="true" />
        {habit.streak}
      </span>
      <CaretRight
        size={15}
        className="shrink-0 text-neutral-300 dark:text-neutral-600"
        aria-hidden="true"
      />
    </div>
  );
});

export function TodayHabitsCard() {
  const { t } = useTranslation();
  const todayQuery = useTodayHabits();
  const { mutate } = useToggleTodayHabit();
  const date = todayQuery.data?.date;
  const items = todayQuery.data?.items ?? [];
  const done = items.filter((item) => item.doneToday).length;

  const handleToggle = useCallback(
    (habit: TodayHabit) => {
      if (!date) {
        return;
      }

      mutate({ habit, date, done: habit.doneToday });
    },
    [date, mutate],
  );

  return (
    <section className="rounded-card border border-neutral-200 bg-white p-5 shadow-card dark:border-neutral-800 dark:bg-surface-container">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold">{t('dashboard.todayTitle')}</h2>
          <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
            {t('dashboard.todayProgress', { done, planned: items.length })}
          </p>
        </div>
        <Link to="/habits/new" className={buttonClass('secondary', 'h-9 px-3 text-xs')}>
          <Plus size={15} weight="bold" aria-hidden="true" />
          {t('common.add')}
        </Link>
      </div>

      <div className="mt-4">
        <QueryState
          isLoading={todayQuery.isLoading}
          isError={todayQuery.isError}
          onRetry={() => void todayQuery.refetch()}
          isEmpty={!todayQuery.isLoading && !todayQuery.isError && items.length === 0}
          rows={3}
          empty={
            <EmptyState
              icon={Check}
              title={t('dashboard.todayEmptyTitle')}
              text={t('dashboard.todayEmptyText')}
              action={
                <Link to="/habits/new" className={buttonClass('primary', 'h-9 px-3 text-xs')}>
                  <Plus size={15} weight="bold" aria-hidden="true" />
                  {t('habits.add')}
                </Link>
              }
            />
          }
        >
          <div className="space-y-2">
            {items.map((habit) => (
              <TodayHabitRow key={habit.id} habit={habit} onToggle={handleToggle} />
            ))}
          </div>
        </QueryState>
      </div>
    </section>
  );
}
