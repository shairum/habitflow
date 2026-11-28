import {
  Archive,
  ArrowCounterClockwise,
  CaretRight,
  Flame,
  PencilSimple,
  Trash,
} from '@phosphor-icons/react';
import { memo } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';

import { CATEGORY_META } from '../../data/categoryMeta';
import type { Habit } from '../../types/habits';
import { formatSchedule } from '../../utils/dashboard';

type HabitCardProps = {
  habit: Habit;
  archivePending?: boolean;
  onArchive: (habit: Habit) => void;
  onDelete: (habit: Habit) => void;
};

export const HabitCard = memo(function HabitCard({
  habit,
  archivePending = false,
  onArchive,
  onDelete,
}: HabitCardProps) {
  const { t } = useTranslation();
  const category = CATEGORY_META[habit.category] ?? CATEGORY_META.other;
  const CategoryIcon = category.icon;
  const progress = habit.weekProgress.percent ?? 0;
  const schedule = formatSchedule(habit.daysOfWeek, t);

  return (
    <article className="rounded-card border border-neutral-200 bg-white p-4 shadow-card transition hover:border-neutral-300 dark:border-neutral-800 dark:bg-surface-container dark:hover:border-neutral-700">
      <div className="flex items-start gap-3">
        <Link to={`/habits/${habit.id}`} className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="truncate text-base font-semibold text-neutral-900 dark:text-neutral-100">
              {habit.title}
            </h2>
            {habit.isArchived ? (
              <span className="rounded-full bg-neutral-100 px-2 py-0.5 text-[10px] font-semibold text-neutral-500 dark:bg-neutral-800 dark:text-neutral-400">
                {t('habits.statusArchived')}
              </span>
            ) : null}
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-neutral-500 dark:text-neutral-400">
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${category.badgeClass}`}
            >
              <CategoryIcon size={11} weight="fill" aria-hidden="true" />
              {t(`categories.${habit.category}`, { defaultValue: t('categories.other') })}
            </span>
            <span>·</span>
            <span>{schedule}</span>
          </div>
        </Link>

        <div className="flex shrink-0 items-center gap-1">
          <Link
            to={`/habits/${habit.id}/edit`}
            className="grid h-9 w-9 place-items-center rounded-control text-neutral-500 transition hover:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-neutral-800"
            aria-label={`${t('habits.edit')}: ${habit.title}`}
          >
            <PencilSimple size={17} aria-hidden="true" />
          </Link>
          <button
            type="button"
            onClick={() => onArchive(habit)}
            disabled={archivePending}
            className="grid h-9 w-9 place-items-center rounded-control text-neutral-500 transition hover:bg-neutral-100 disabled:opacity-50 dark:text-neutral-400 dark:hover:bg-neutral-800"
            aria-label={`${habit.isArchived ? t('habits.unarchive') : t('habits.archive')}: ${habit.title}`}
          >
            {habit.isArchived ? (
              <ArrowCounterClockwise size={17} aria-hidden="true" />
            ) : (
              <Archive size={17} aria-hidden="true" />
            )}
          </button>
          <button
            type="button"
            onClick={() => onDelete(habit)}
            className="grid h-9 w-9 place-items-center rounded-control text-neutral-400 transition hover:bg-danger-100 hover:text-danger-600 dark:hover:bg-danger-700/20 dark:hover:text-danger-300"
            aria-label={`${t('habits.delete')}: ${habit.title}`}
          >
            <Trash size={17} aria-hidden="true" />
          </button>
          <Link
            to={`/habits/${habit.id}`}
            className="grid h-9 w-7 place-items-center text-neutral-300 hover:text-neutral-600 dark:text-neutral-600 dark:hover:text-neutral-200"
            aria-label={habit.title}
          >
            <CaretRight size={17} aria-hidden="true" />
          </Link>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between gap-3 text-xs">
        <span
          className="flex items-center gap-1 text-xs font-semibold text-warning-700 dark:text-warning-500"
          title={t('dashboard.streak', { count: habit.streak })}
        >
          <Flame size={14} weight="fill" aria-hidden="true" />
          {habit.streak}
        </span>
        <span className="text-xs text-neutral-500 dark:text-neutral-400">
          {t('habits.weekProgress', {
            done: habit.weekProgress.done,
            planned: habit.weekProgress.planned,
          })}
        </span>
      </div>
      <div
        className="mt-2 h-1.5 overflow-hidden rounded-full bg-neutral-100 dark:bg-neutral-800"
        role="progressbar"
        aria-valuenow={progress}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={t('habits.weekProgress', {
          done: habit.weekProgress.done,
          planned: habit.weekProgress.planned,
        })}
      >
        <div
          className="h-full rounded-full bg-primary-500 transition-all"
          style={{ width: `${progress}%` }}
        />
      </div>
    </article>
  );
});
