import {
  Archive,
  ArrowCounterClockwise,
  ArrowLeft,
  CheckCircle,
  Fire,
  PencilSimple,
  Trophy,
} from '@phosphor-icons/react';
import { useTranslation } from 'react-i18next';
import { Link, Outlet, useParams } from 'react-router-dom';

import { HabitCalendar } from '../components/habits/HabitCalendar';
import { HabitWeekChart } from '../components/habits/HabitWeekChart';
import { HabitNotes } from '../components/habits/HabitNotes';
import { buttonClass } from '../components/ui/buttonStyles';
import { QueryState } from '../components/ui/QueryState';
import { CATEGORY_META } from '../data/categoryMeta';
import { useAuth } from '../hooks/useAuth';
import { useArchiveHabit, useHabit } from '../hooks/useHabits';
import { dateInTimeZone, formatFullDate, todayInTimeZone } from '../utils/calendar';

export default function HabitDetailPage() {
  const { t, i18n } = useTranslation();
  const { id } = useParams();
  const habitId = id ? Number(id) : undefined;
  const { user } = useAuth();
  const habitQuery = useHabit(habitId);
  const archiveMutation = useArchiveHabit();
  const timeZone = user?.timezone ?? 'Europe/Moscow';
  const today = todayInTimeZone(timeZone);
  const locale = i18n.language === 'en' ? 'en-US' : 'ru-RU';
  const habit = habitQuery.data?.habit;
  const category = habit ? (CATEGORY_META[habit.category] ?? CATEGORY_META.other) : null;
  const CategoryIcon = category?.icon;

  return (
    <div className="space-y-6">
      <Link
        to="/habits"
        className="inline-flex items-center gap-2 text-sm font-semibold text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100"
      >
        <ArrowLeft size={16} aria-hidden="true" />
        {t('detail.back')}
      </Link>

      <QueryState
        isLoading={habitQuery.isLoading}
        isError={habitQuery.isError}
        onRetry={() => void habitQuery.refetch()}
        rows={2}
      >
        {habit ? (
          <>
            <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-2xl font-bold tracking-tight text-neutral-900 md:text-3xl dark:text-neutral-50">
                    {habit.title}
                  </h1>
                  <span
                    className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                      habit.isArchived
                        ? 'bg-neutral-100 text-neutral-500 dark:bg-neutral-800 dark:text-neutral-400'
                        : 'bg-primary-100 text-primary-700 dark:bg-primary-700/30 dark:text-primary-100'
                    }`}
                  >
                    {habit.isArchived ? t('detail.archived') : t('detail.active')}
                  </span>
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-neutral-500 dark:text-neutral-400">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="text-neutral-400">{t('detail.category')}:</span>
                    {CategoryIcon ? (
                      <CategoryIcon
                        size={15}
                        weight="fill"
                        className="text-primary-500"
                        aria-hidden="true"
                      />
                    ) : null}
                    {t(`categories.${habit.category}`, { defaultValue: t('categories.other') })}
                  </span>
                  <span>
                    <span className="text-neutral-400">{t('detail.created')}:</span>{' '}
                    {formatFullDate(dateInTimeZone(habit.createdAt, timeZone), locale)}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Link to={`/habits/${habit.id}/edit`} className={buttonClass('secondary')}>
                  <PencilSimple size={16} aria-hidden="true" />
                  {t('detail.edit')}
                </Link>
                <button
                  type="button"
                  onClick={() =>
                    archiveMutation.mutate({ id: habit.id, archived: !habit.isArchived })
                  }
                  disabled={archiveMutation.isPending}
                  className={buttonClass('secondary')}
                >
                  {habit.isArchived ? (
                    <ArrowCounterClockwise size={16} aria-hidden="true" />
                  ) : (
                    <Archive size={16} aria-hidden="true" />
                  )}
                  {habit.isArchived ? t('detail.unarchive') : t('detail.archive')}
                </button>
              </div>
            </header>

            <section className="grid gap-4 sm:grid-cols-3">
              <StatCard icon={Fire} label={t('detail.currentStreak')} value={habit.streak} />
              <StatCard icon={Trophy} label={t('detail.bestStreak')} value={habit.bestStreak} />
              <StatCard icon={CheckCircle} label={t('detail.totalDone')} value={habit.totalDone} />
            </section>

            <HabitWeekChart habit={habit} timeZone={timeZone} today={today} />

            <div className="grid gap-4 xl:grid-cols-[1.25fr_0.75fr]">
              <HabitCalendar habit={habit} timeZone={timeZone} today={today} />
              <HabitNotes habitId={habit.id} timeZone={timeZone} />
            </div>
          </>
        ) : null}
      </QueryState>

      <Outlet />
    </div>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Fire;
  label: string;
  value: number;
}) {
  return (
    <article className="rounded-card border border-neutral-200 bg-white p-5 shadow-card dark:border-neutral-800 dark:bg-surface-container">
      <div className="flex items-center justify-between gap-3">
        <span className="grid h-10 w-10 place-items-center rounded-control bg-primary-50 text-primary-600 dark:bg-primary-700/30 dark:text-primary-200">
          <Icon size={21} weight="duotone" aria-hidden="true" />
        </span>
        <span className="text-3xl font-bold tracking-tight">{value}</span>
      </div>
      <p className="mt-3 text-sm text-neutral-500 dark:text-neutral-400">{label}</p>
    </article>
  );
}
