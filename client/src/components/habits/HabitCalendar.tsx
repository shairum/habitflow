import { CaretLeft, CaretRight } from '@phosphor-icons/react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useHabitLogs } from '../../hooks/useHabits';
import type { Habit, HabitLog } from '../../types/habits';
import {
  calendarCells,
  dateInTimeZone,
  formatMonthLabel,
  monthRange,
  parseDate,
  shiftMonth,
  weekdayIndex,
  weekdayKey,
  type CalendarMonth,
} from '../../utils/calendar';
import { QueryState } from '../ui/QueryState';

type HabitCalendarProps = {
  habit: Habit;
  timeZone: string;
  today: string;
};

type DayStatus = 'done' | 'missed' | 'today' | 'future' | 'neutral';

function getStatus(
  date: string,
  inMonth: boolean,
  log: HabitLog | undefined,
  habit: Habit,
  createdAt: string,
  today: string,
): DayStatus {
  if (!inMonth || date < createdAt) {
    return 'neutral';
  }
  if (date > today) {
    return 'future';
  }
  if (log?.status === 'done') {
    return 'done';
  }
  if (date === today) {
    return 'today';
  }
  if (date < today && habit.daysOfWeek.includes(weekdayIndex(date)) && !log) {
    return 'missed';
  }
  if (log?.status === 'skipped') {
    return 'missed';
  }
  return 'neutral';
}

const statusClasses: Record<DayStatus, string> = {
  done: 'bg-primary-500 text-white',
  missed: 'bg-danger-100 text-danger-700 dark:bg-danger-700/30 dark:text-danger-100',
  today:
    'bg-primary-50 text-primary-700 ring-2 ring-primary-500 dark:bg-primary-700/30 dark:text-primary-100',
  future: 'text-neutral-400 dark:text-neutral-500',
  neutral: 'text-neutral-600 dark:text-neutral-300',
};

export function HabitCalendar({ habit, timeZone, today }: HabitCalendarProps) {
  const { t, i18n } = useTranslation();
  const [month, setMonth] = useState<CalendarMonth>(() => {
    const { year, month: monthNumber } = parseDate(today);
    return { year, month: monthNumber };
  });
  const range = monthRange(month);
  const logsQuery = useHabitLogs(habit.id, range.from, range.to);
  const locale = i18n.language === 'en' ? 'en-US' : 'ru-RU';
  const createdAt = dateInTimeZone(habit.createdAt, timeZone);
  const cells = calendarCells(month);
  const logsByDate = new Map((logsQuery.data?.items ?? []).map((log) => [log.date, log]));

  return (
    <section className="rounded-card border border-neutral-200 bg-white p-5 shadow-card dark:border-neutral-800 dark:bg-surface-container">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold">{t('detail.calendar')}</h2>
          <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
            {t('detail.calendarSubtitle')}
          </p>
        </div>
        <div className="flex items-center gap-1 rounded-control border border-neutral-200 p-1 dark:border-neutral-700">
          <button
            type="button"
            onClick={() => setMonth(shiftMonth(month, -1))}
            className="grid h-8 w-8 place-items-center rounded-md text-neutral-500 hover:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-neutral-800"
            aria-label={t('detail.previousMonth')}
          >
            <CaretLeft size={15} aria-hidden="true" />
          </button>
          <select
            value={month.month}
            onChange={(event) => setMonth({ ...month, month: Number(event.target.value) })}
            className="min-w-36 bg-transparent px-2 py-1 text-center text-sm font-semibold outline-none"
            aria-label={t('detail.calendar')}
          >
            {Array.from({ length: 12 }, (_, index) => (
              <option key={index + 1} value={index + 1}>
                {formatMonthLabel({ year: month.year, month: index + 1 }, locale)}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => setMonth(shiftMonth(month, 1))}
            className="grid h-8 w-8 place-items-center rounded-md text-neutral-500 hover:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-neutral-800"
            aria-label={t('detail.nextMonth')}
          >
            <CaretRight size={15} aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="mt-5">
        <QueryState
          isLoading={logsQuery.isLoading}
          isError={logsQuery.isError}
          onRetry={() => void logsQuery.refetch()}
          rows={2}
        >
          <div className="grid grid-cols-7 gap-1">
            {Array.from({ length: 7 }, (_, index) => (
              <div
                key={index}
                className="pb-2 text-center text-[11px] font-semibold uppercase tracking-wide text-neutral-400 dark:text-neutral-500"
              >
                {t(`weekdays.${weekdayKey(index)}`)}
              </div>
            ))}
            {cells.map((cell) => {
              const status = getStatus(
                cell.date,
                cell.inMonth,
                logsByDate.get(cell.date),
                habit,
                createdAt,
                today,
              );
              const label =
                status === 'done'
                  ? t('detail.legendDone')
                  : status === 'missed'
                    ? t('detail.legendMissed')
                    : status === 'today'
                      ? t('detail.legendToday')
                      : undefined;

              return (
                <div
                  key={cell.date}
                  className={`flex aspect-square items-center justify-center rounded-control text-sm font-medium transition ${statusClasses[status]} ${
                    cell.inMonth ? '' : 'opacity-35'
                  } ${cell.date === today ? 'ring-2 ring-primary-500' : ''}`}
                  title={label ? `${cell.date} · ${label}` : cell.date}
                  aria-label={label ? `${cell.date}, ${label}` : cell.date}
                >
                  {cell.day}
                </div>
              );
            })}
          </div>
        </QueryState>

        <div className="mt-4 flex flex-wrap items-center gap-4 border-t border-neutral-100 pt-3 text-[11px] text-neutral-500 dark:border-neutral-800 dark:text-neutral-400">
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-primary-500" />
            {t('detail.legendDone')}
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-danger-500" />
            {t('detail.legendMissed')}
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full border-2 border-primary-500" />
            {t('detail.legendToday')}
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-neutral-300 dark:bg-neutral-600" />
            {t('detail.legendFuture')}
          </span>
        </div>
      </div>
    </section>
  );
}
