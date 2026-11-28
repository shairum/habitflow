import { ChartBar } from '@phosphor-icons/react';
import { useTranslation } from 'react-i18next';
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

import { useHabitLogs } from '../../hooks/useHabits';
import { useThemeStore } from '../../store/theme';
import type { Habit } from '../../types/habits';
import { eachDate, startOfWeek, weekdayIndex } from '../../utils/calendar';
import { formatWeekdayLabel } from '../../utils/dashboard';
import { QueryState } from '../ui/QueryState';

type HabitWeekChartProps = {
  habit: Habit;
  timeZone: string;
  today: string;
};

export function HabitWeekChart({ habit, today }: HabitWeekChartProps) {
  const { t, i18n } = useTranslation();
  const theme = useThemeStore((state) => state.theme);
  const weekStart = startOfWeek(today);
  const logsQuery = useHabitLogs(habit.id, weekStart, today);
  const locale = i18n.language === 'en' ? 'en-US' : 'ru-RU';
  const isDark =
    theme === 'dark' ||
    (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
  const doneDates = new Set(
    (logsQuery.data?.items ?? []).filter((log) => log.status === 'done').map((log) => log.date),
  );
  const points = eachDate(weekStart, today).map((date) => ({
    date,
    label: formatWeekdayLabel(date, locale),
    value: doneDates.has(date) ? 100 : 0,
    scheduled: habit.daysOfWeek.includes(weekdayIndex(date)),
  }));

  return (
    <section className="rounded-card border border-neutral-200 bg-white p-5 shadow-card dark:border-neutral-800 dark:bg-surface-container">
      <div className="flex items-start gap-3">
        <span className="grid h-10 w-10 place-items-center rounded-control bg-primary-50 text-primary-600 dark:bg-primary-700/30 dark:text-primary-200">
          <ChartBar size={20} weight="duotone" aria-hidden="true" />
        </span>
        <div>
          <h2 className="text-base font-semibold">{t('detail.weekActivity')}</h2>
          <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
            {t('detail.weekActivityHint')}
          </p>
        </div>
      </div>

      <div className="mt-4">
        <QueryState
          isLoading={logsQuery.isLoading}
          isError={logsQuery.isError}
          onRetry={() => void logsQuery.refetch()}
          rows={1}
        >
          <div className="h-40 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={points} margin={{ top: 5, right: 4, left: -25, bottom: 0 }}>
                <XAxis
                  dataKey="label"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: isDark ? '#8e9187' : '#74776e', fontSize: 11 }}
                />
                <YAxis domain={[0, 100]} hide />
                <Tooltip
                  cursor={{ fill: isDark ? 'rgba(129, 199, 132, 0.08)' : 'rgba(27, 94, 32, 0.05)' }}
                  contentStyle={{
                    borderRadius: 10,
                    border: `1px solid ${isDark ? '#454840' : '#e1e4d8'}`,
                    background: isDark ? '#1d1d1d' : '#ffffff',
                    color: isDark ? '#eef1e7' : '#1a1c19',
                    fontSize: 12,
                  }}
                  formatter={(value) => [`${value ?? 0}%`, t('dashboard.doneToday')]}
                />
                <Bar dataKey="value" fill="#1b5e20" radius={[4, 4, 0, 0]} maxBarSize={28} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </QueryState>
      </div>
    </section>
  );
}
