import { ChartBar } from '@phosphor-icons/react';
import { useTranslation } from 'react-i18next';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

import { useStatsTimeline } from '../../hooks/useStats';
import { useThemeStore } from '../../store/theme';
import type { StatsPeriod } from '../../types/stats';
import { formatStatsRange, formatTimelineLabel } from '../../utils/stats';
import { QueryState } from '../ui/QueryState';

type StatsTimelineCardProps = {
  period: StatsPeriod;
  date: string;
};

export function StatsTimelineCard({ period, date }: StatsTimelineCardProps) {
  const { t, i18n } = useTranslation();
  const theme = useThemeStore((state) => state.theme);
  const timelineQuery = useStatsTimeline(period, date);
  const data = timelineQuery.data;
  const locale = i18n.language === 'en' ? 'en-US' : 'ru-RU';
  const isDark =
    theme === 'dark' ||
    (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
  const points =
    data?.points.map((point) => ({
      ...point,
      label: formatTimelineLabel(period, point.from, locale),
      value: point.percent ?? 0,
    })) ?? [];
  const meaningfulPoints = data?.points.filter((point) => point.planned > 0) ?? [];
  const isEmpty =
    !timelineQuery.isLoading &&
    !timelineQuery.isError &&
    Boolean(data) &&
    meaningfulPoints.length < 2;

  return (
    <section className="rounded-card border border-neutral-200 bg-white p-5 shadow-card dark:border-neutral-800 dark:bg-surface-container">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold">{t('stats.periodProgress')}</h2>
          <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
            {t('stats.periodProgressSubtitle')}
          </p>
          {data ? (
            <p className="mt-1 text-xs text-neutral-400 dark:text-neutral-500">
              {formatStatsRange(period, data.from, data.to, locale)}
            </p>
          ) : null}
        </div>
        <div className="text-right">
          <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
            {t('stats.average')}
          </p>
          <p className="text-xl font-bold">{data?.average == null ? '—' : `${data.average}%`}</p>
        </div>
      </div>

      <div className="mt-4">
        <QueryState
          isLoading={timelineQuery.isLoading}
          isError={timelineQuery.isError}
          onRetry={() => void timelineQuery.refetch()}
          isEmpty={isEmpty}
          rows={2}
          empty={
            <div className="grid min-h-48 place-items-center rounded-control bg-neutral-50 px-4 text-center dark:bg-neutral-800/50">
              <div>
                <ChartBar
                  size={30}
                  className="mx-auto text-neutral-300 dark:text-neutral-600"
                  aria-hidden="true"
                />
                <p className="mt-2 text-sm text-neutral-500 dark:text-neutral-400">
                  {t('stats.insufficient')}
                </p>
              </div>
            </div>
          }
        >
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={points} margin={{ top: 8, right: 4, left: -20, bottom: 0 }}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke={isDark ? '#2e322b' : '#e1e4d8'}
                />
                <XAxis
                  dataKey="label"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: isDark ? '#8e9187' : '#74776e', fontSize: 11 }}
                />
                <YAxis
                  domain={[0, 100]}
                  ticks={[0, 25, 50, 75, 100]}
                  orientation="right"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: isDark ? '#8e9187' : '#74776e', fontSize: 11 }}
                  tickFormatter={(value: number) => `${value}%`}
                />
                <Tooltip
                  cursor={{ fill: isDark ? 'rgba(129, 199, 132, 0.08)' : 'rgba(27, 94, 32, 0.05)' }}
                  contentStyle={{
                    borderRadius: 10,
                    border: `1px solid ${isDark ? '#454840' : '#e1e4d8'}`,
                    background: isDark ? '#1d1d1d' : '#ffffff',
                    color: isDark ? '#eef1e7' : '#1a1c19',
                    fontSize: 12,
                  }}
                  formatter={(value) => [`${value ?? 0}%`, t('stats.overallProgress')]}
                />
                <Bar dataKey="value" fill="#1b5e20" radius={[5, 5, 0, 0]} maxBarSize={42} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </QueryState>
      </div>
    </section>
  );
}
