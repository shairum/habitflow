import { Trophy } from '@phosphor-icons/react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';

import { useStatsTopHabits } from '../../hooks/useStats';
import type { StatsPeriod } from '../../types/stats';
import { formatStatsRange } from '../../utils/stats';
import { QueryState } from '../ui/QueryState';

type TopHabitsCardProps = {
  period: StatsPeriod;
  date: string;
};

export function TopHabitsCard({ period, date }: TopHabitsCardProps) {
  const { t, i18n } = useTranslation();
  const topQuery = useStatsTopHabits(period, date);
  const data = topQuery.data;
  const locale = i18n.language === 'en' ? 'en-US' : 'ru-RU';
  const items = data?.items ?? [];
  const isEmpty = !topQuery.isLoading && !topQuery.isError && Boolean(data) && items.length === 0;

  return (
    <section className="rounded-card border border-neutral-200 bg-white p-5 shadow-card dark:border-neutral-800 dark:bg-surface-container">
      <div>
        <h2 className="text-base font-semibold">{t('stats.topHabits')}</h2>
        <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
          {t('stats.topHabitsSubtitle')}
        </p>
        {data ? (
          <p className="mt-1 text-xs text-neutral-400 dark:text-neutral-500">
            {formatStatsRange(period, data.from, data.to, locale)}
          </p>
        ) : null}
      </div>

      <div className="mt-5">
        <QueryState
          isLoading={topQuery.isLoading}
          isError={topQuery.isError}
          onRetry={() => void topQuery.refetch()}
          isEmpty={isEmpty}
          rows={2}
          empty={
            <div className="grid min-h-36 place-items-center rounded-control bg-neutral-50 px-4 text-center dark:bg-neutral-800/50">
              <div>
                <Trophy
                  size={28}
                  className="mx-auto text-neutral-300 dark:text-neutral-600"
                  aria-hidden="true"
                />
                <p className="mt-2 text-sm text-neutral-500 dark:text-neutral-400">
                  {t('stats.noData')}
                </p>
              </div>
            </div>
          }
        >
          <ol className="space-y-3">
            {items.map((item, index) => (
              <li key={item.id}>
                <div className="flex items-center gap-2">
                  <span className="w-4 shrink-0 text-xs font-bold text-neutral-400">
                    {index + 1}
                  </span>
                  <Link
                    to={`/habits/${item.id}`}
                    className="min-w-0 flex-1 truncate text-sm font-semibold text-neutral-800 hover:text-primary-600 dark:text-neutral-100 dark:hover:text-primary-300"
                  >
                    {item.title}
                  </Link>
                  <span className="text-xs font-bold text-neutral-600 dark:text-neutral-300">
                    {item.percent == null ? '—' : `${item.percent}%`}
                  </span>
                </div>
                <div className="mt-1.5 flex items-center gap-2 pl-6">
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-neutral-100 dark:bg-neutral-800">
                    <div
                      className="h-full rounded-full bg-primary-500"
                      style={{ width: `${item.percent ?? 0}%` }}
                    />
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </QueryState>
      </div>
    </section>
  );
}
