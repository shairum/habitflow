import { CalendarBlank, CaretLeft, CaretRight } from '@phosphor-icons/react';
import { useTranslation } from 'react-i18next';

import type { StatsPeriod } from '../../types/stats';
import { formatStatsPeriodLabel, shiftPeriodDate } from '../../utils/stats';

type StatsToolbarProps = {
  period: StatsPeriod;
  date: string;
  today: string;
  onPeriodChange: (period: StatsPeriod) => void;
  onDateChange: (date: string) => void;
};

const periods: StatsPeriod[] = ['week', 'month', 'year'];

export function StatsToolbar({
  period,
  date,
  today,
  onPeriodChange,
  onDateChange,
}: StatsToolbarProps) {
  const { t, i18n } = useTranslation();
  const locale = i18n.language === 'en' ? 'en-US' : 'ru-RU';

  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="inline-flex rounded-control border border-neutral-200 bg-white p-1 dark:border-neutral-700 dark:bg-surface-container">
        {periods.map((value) => (
          <button
            key={value}
            type="button"
            onClick={() => onPeriodChange(value)}
            aria-pressed={period === value}
            className={`rounded-md px-3 py-1.5 text-xs font-semibold transition ${
              period === value
                ? 'bg-primary-50 text-primary-700 dark:bg-primary-700/30 dark:text-primary-100'
                : 'text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100'
            }`}
          >
            {t(`stats.${value}`)}
          </button>
        ))}
      </div>

      <div className="flex items-center gap-1 rounded-control border border-neutral-200 bg-white p-1 dark:border-neutral-700 dark:bg-surface-container">
        <button
          type="button"
          onClick={() => onDateChange(shiftPeriodDate(date, period, -1))}
          className="grid h-8 w-8 place-items-center rounded-md text-neutral-500 hover:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-neutral-800"
          aria-label={t('detail.previousMonth')}
        >
          <CaretLeft size={15} aria-hidden="true" />
        </button>
        <span className="min-w-40 px-1 text-center text-xs font-semibold">
          {formatStatsPeriodLabel(period, date, locale)}
        </span>
        <button
          type="button"
          onClick={() => onDateChange(shiftPeriodDate(date, period, 1))}
          className="grid h-8 w-8 place-items-center rounded-md text-neutral-500 hover:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-neutral-800"
          aria-label={t('detail.nextMonth')}
        >
          <CaretRight size={15} aria-hidden="true" />
        </button>
      </div>

      <label className="relative">
        <span className="sr-only">{t('stats.selectedPeriod')}</span>
        <CalendarBlank
          size={15}
          className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-neutral-400"
          aria-hidden="true"
        />
        <input
          type="date"
          value={date}
          onChange={(event) => event.target.value && onDateChange(event.target.value)}
          className="h-10 rounded-control border border-neutral-200 bg-white pl-8 pr-2 text-xs font-medium text-neutral-600 outline-none focus:border-primary-500 dark:border-neutral-700 dark:bg-surface-container dark:text-neutral-300"
        />
      </label>
      <button
        type="button"
        onClick={() => onDateChange(today)}
        className="h-10 rounded-control px-2 text-xs font-semibold text-primary-600 hover:bg-primary-50 dark:text-primary-300 dark:hover:bg-primary-700/20"
      >
        {t('stats.todayButton')}
      </button>
    </div>
  );
}
