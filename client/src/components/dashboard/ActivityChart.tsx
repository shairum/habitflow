import { ChartBar } from '@phosphor-icons/react';
import { useTranslation } from 'react-i18next';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

import { useWeeklyActivity } from '../../hooks/useDashboard';
import { useThemeStore } from '../../store/theme';
import { formatWeekRange, formatWeekdayLabel } from '../../utils/dashboard';
import { EmptyState } from '../ui/EmptyState';
import { QueryState } from '../ui/QueryState';

export function ActivityChart() {
  const { t, i18n } = useTranslation();
  const theme = useThemeStore((state) => state.theme);
  const activityQuery = useWeeklyActivity();
  const data = activityQuery.data;
  const locale = i18n.language === 'en' ? 'en-US' : 'ru-RU';
  const isDark =
    theme === 'dark' ||
    (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
  const points =
    data?.points.map((point) => ({
      ...point,
      label: formatWeekdayLabel(point.date, locale),
      value: point.percent ?? 0,
    })) ?? [];
  const isEmpty =
    !activityQuery.isLoading &&
    !activityQuery.isError &&
    Boolean(data) &&
    points.every((point) => point.planned === 0);

  return (
    <section className="rounded-card border border-neutral-200 bg-white p-5 shadow-card dark:border-neutral-800 dark:bg-surface-container">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold">{t('dashboard.activityTitle')}</h2>
          {data ? (
            <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
              {formatWeekRange(data.from, data.to, locale)}
            </p>
          ) : null}
        </div>
        <div className="text-right">
          <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
            {t('dashboard.average')}
          </p>
          <p className="text-xl font-bold">{data?.average == null ? '—' : `${data.average}%`}</p>
        </div>
      </div>

      <div className="mt-4">
        <QueryState
          isLoading={activityQuery.isLoading}
          isError={activityQuery.isError}
          onRetry={() => void activityQuery.refetch()}
          isEmpty={isEmpty}
          rows={2}
          empty={
            <EmptyState
              icon={ChartBar}
              title={t('dashboard.activityEmptyTitle')}
              text={t('dashboard.activityEmptyText')}
            />
          }
        >
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={points} margin={{ top: 8, right: 4, left: -24, bottom: 0 }}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke={isDark ? '#2e322b' : '#e1e4d8'}
                />
                <XAxis
                  dataKey="label"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: isDark ? '#8e9187' : '#74776e', fontSize: 12 }}
                />
                <YAxis
                  domain={[0, 100]}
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
                  formatter={(value) => [`${value ?? 0}%`, t('dashboard.kpiWeek')]}
                />
                <Bar dataKey="value" fill="#1b5e20" radius={[5, 5, 0, 0]} maxBarSize={38} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </QueryState>
      </div>
    </section>
  );
}
