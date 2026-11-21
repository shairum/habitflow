import { ChartBar } from '@phosphor-icons/react';
import { useTranslation } from 'react-i18next';

import { useStatsCategories } from '../../hooks/useStats';
import { CATEGORY_META } from '../../data/categoryMeta';
import type { StatsPeriod } from '../../types/stats';
import { formatStatsRange } from '../../utils/stats';
import { QueryState } from '../ui/QueryState';

type CategoryStatsCardProps = {
  period: StatsPeriod;
  date: string;
};

export function CategoryStatsCard({ period, date }: CategoryStatsCardProps) {
  const { t, i18n } = useTranslation();
  const categoriesQuery = useStatsCategories(period, date);
  const data = categoriesQuery.data;
  const locale = i18n.language === 'en' ? 'en-US' : 'ru-RU';
  const items = data?.items ?? [];
  const isEmpty =
    !categoriesQuery.isLoading &&
    !categoriesQuery.isError &&
    Boolean(data) &&
    (items.length === 0 || data?.totalDone === 0);

  return (
    <section className="rounded-card border border-neutral-200 bg-white p-5 shadow-card dark:border-neutral-800 dark:bg-surface-container">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold">{t('stats.byCategories')}</h2>
          <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
            {t('stats.byCategoriesSubtitle')}
          </p>
          {data ? (
            <p className="mt-1 text-xs text-neutral-400 dark:text-neutral-500">
              {formatStatsRange(period, data.from, data.to, locale)}
            </p>
          ) : null}
        </div>
      </div>

      <div className="mt-5">
        <QueryState
          isLoading={categoriesQuery.isLoading}
          isError={categoriesQuery.isError}
          onRetry={() => void categoriesQuery.refetch()}
          isEmpty={isEmpty}
          rows={2}
          empty={
            <div className="grid min-h-36 place-items-center rounded-control bg-neutral-50 px-4 text-center dark:bg-neutral-800/50">
              <div>
                <ChartBar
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
          <div className="flex h-3 overflow-hidden rounded-full bg-neutral-100 dark:bg-neutral-800">
            {items.map((item) => {
              const color = CATEGORY_META[item.category]?.barColor ?? CATEGORY_META.other.barColor;
              return (
                <span
                  key={item.category}
                  style={{ width: `${item.percent}%`, backgroundColor: color }}
                  title={`${t(`categories.${item.category}`, { defaultValue: t('categories.other') })} · ${item.percent}%`}
                />
              );
            })}
          </div>

          <ul className="mt-4 space-y-2">
            {items.map((item) => {
              const color = CATEGORY_META[item.category]?.barColor ?? CATEGORY_META.other.barColor;
              return (
                <li key={item.category} className="flex items-center gap-2 text-sm">
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: color }}
                  />
                  <span className="min-w-0 flex-1 truncate text-neutral-700 dark:text-neutral-200">
                    {t(`categories.${item.category}`, { defaultValue: t('categories.other') })}
                  </span>
                  <span className="font-semibold text-neutral-900 dark:text-neutral-100">
                    {item.percent}%
                  </span>
                </li>
              );
            })}
          </ul>
        </QueryState>
      </div>
    </section>
  );
}
