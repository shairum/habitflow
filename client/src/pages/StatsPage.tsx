import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { CategoryStatsCard } from '../components/stats/CategoryStatsCard';
import { OverallProgressCard } from '../components/stats/OverallProgressCard';
import { StatsTimelineCard } from '../components/stats/StatsTimelineCard';
import { StatsToolbar } from '../components/stats/StatsToolbar';
import { StreakSummaryCard } from '../components/stats/StreakSummaryCard';
import { TopHabitsCard } from '../components/stats/TopHabitsCard';
import { PageHeader } from '../components/ui/PageHeader';
import { useAuth } from '../hooks/useAuth';
import type { StatsPeriod } from '../types/stats';
import { todayInTimeZone } from '../utils/calendar';

export default function StatsPage() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const today = todayInTimeZone(user?.timezone ?? 'Europe/Moscow');
  const [period, setPeriod] = useState<StatsPeriod>('week');
  const [date, setDate] = useState(today);

  return (
    <div className="space-y-6">
      <PageHeader title={t('stats.title')} description={t('stats.subtitle')} />

      <StatsToolbar
        period={period}
        date={date}
        today={today}
        onPeriodChange={setPeriod}
        onDateChange={setDate}
      />

      <StreakSummaryCard />
      <OverallProgressCard period={period} date={date} />
      <StatsTimelineCard period={period} date={date} />

      <div className="grid gap-4 lg:grid-cols-2">
        <CategoryStatsCard period={period} date={date} />
        <TopHabitsCard period={period} date={date} />
      </div>
    </div>
  );
}
