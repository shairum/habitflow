import { Plus } from '@phosphor-icons/react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';

import { ActivityChart } from '../components/dashboard/ActivityChart';
import { KpiCards } from '../components/dashboard/KpiCards';
import { ProfileMenu } from '../components/dashboard/ProfileMenu';
import { TodayHabitsCard } from '../components/dashboard/TodayHabitsCard';
import { PageHeader } from '../components/ui/PageHeader';
import { buttonClass } from '../components/ui/buttonStyles';
import { useAuth } from '../hooks/useAuth';

export default function DashboardPage() {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const date = new Intl.DateTimeFormat(i18n.language === 'en' ? 'en-US' : 'ru-RU', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(new Date());

  return (
    <div className="space-y-6">
      <PageHeader
        title={t('dashboard.greeting', { name: user?.displayName ?? t('common.appName') })}
        description={t('dashboard.subtitle', { date })}
        actions={
          <>
            <ProfileMenu />
            <Link to="/habits/new" className={buttonClass('primary')}>
              <Plus size={17} weight="bold" aria-hidden="true" />
              {t('habits.add')}
            </Link>
          </>
        }
      />

      <KpiCards />

      <div className="grid gap-4 xl:grid-cols-[1.2fr_0.8fr]">
        <TodayHabitsCard />
        <ActivityChart />
      </div>
    </div>
  );
}
