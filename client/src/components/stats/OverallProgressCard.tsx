import { ArrowDownRight, ArrowUpRight, Minus } from '@phosphor-icons/react';
import { useTranslation } from 'react-i18next';

import { useStatsOverview } from '../../hooks/useStats';
import type { StatsPeriod } from '../../types/stats';
import { formatStatsRange } from '../../utils/stats';
import { QueryState } from '../ui/QueryState';

type OverallProgressCardProps = {
  period: StatsPeriod;
  date: string;
};

export function OverallProgressCard({ period, date }: OverallProgressCardProps) {
  const { t, i18n } = useTranslation();
  const overviewQuery = useStatsOverview(period, date);
  const data = overviewQuery.data;
  const locale = i18n.language === 'en' ? 'en-US' : 'ru-RU';
  const percent = data?.percent ?? 0;
  const dynamics = data?.dynamics ?? null;
  const DynamicsIcon =
    dynamics === null || dynamics === 0 ? Minus : dynamics > 0 ? ArrowUpRight : ArrowDownRight;
  const dynamicsClass =
    dynamics === null || dynamics === 0
      ? 'text-neutral-500 dark:text-neutral-400'
      : dynamics > 0
        ? 'text-success-600 dark:text-success-500'
        : 'text-danger-600 dark:text-danger-400';

  return (
    <section className="rounded-card border border-neutral-200 bg-white p-5 shadow-card dark:border-neutral-800 dark:bg-surface-container">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold">{t('stats.overallProgress')}</h2>
          {data ? (
            <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
              {formatStatsRange(period, data.from, data.to, locale)}
            </p>
          ) : null}
        </div>
        <span className="text-2xl font-bold tracking-tight">
          {data?.percent == null ? '—' : `${data.percent}%`}
        </span>
      </div>

      <div className="mt-5">
        <QueryState
          isLoading={overviewQuery.isLoading}
          isError={overviewQuery.isError}
          onRetry={() => void overviewQuery.refetch()}
          rows={2}
        >
          <div
            className="h-2.5 overflow-hidden rounded-full bg-neutral-100 dark:bg-neutral-800"
            role="progressbar"
            aria-valuenow={percent}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div
              className="h-full rounded-full bg-primary-500 transition-all"
              style={{ width: `${percent}%` }}
            />
          </div>
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-neutral-500 dark:text-neutral-400">
            <span>
              {t('stats.completedOfPlanned', {
                done: data?.done ?? 0,
                planned: data?.planned ?? 0,
              })}
            </span>
            <span className={`inline-flex items-center gap-1 font-semibold ${dynamicsClass}`}>
              <DynamicsIcon size={14} aria-hidden="true" />
              {dynamics === null ? '—' : `${dynamics > 0 ? '+' : ''}${dynamics}%`}
            </span>
          </div>
        </QueryState>
      </div>
    </section>
  );
}
