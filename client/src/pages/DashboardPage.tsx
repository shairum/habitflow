import {
  ArrowRight,
  CalendarCheck,
  ChartLineUp,
  CheckCircle,
  ListChecks,
  Plus,
  Sparkle,
} from '@phosphor-icons/react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';

import { useAuth } from '../hooks/useAuth';
import { PageHeader } from '../components/ui/PageHeader';
import { buttonClass } from '../components/ui/buttonStyles';

const kpis = [
  { key: 'kpiTotal', value: '—', icon: ListChecks },
  { key: 'kpiDone', value: '—', icon: CheckCircle },
  { key: 'kpiWeek', value: '—', icon: ChartLineUp },
] as const;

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
        eyebrow={t('common.stage')}
        title={t('dashboard.greeting', { name: user?.displayName ?? t('common.appName') })}
        description={t('dashboard.subtitle', { date })}
        actions={
          <Link to="/habits/new" className={buttonClass('primary')}>
            <Plus size={17} weight="bold" aria-hidden="true" />
            {t('habits.add')}
          </Link>
        }
      />

      <section className="grid gap-4 sm:grid-cols-3">
        {kpis.map(({ key, value, icon: Icon }) => (
          <article
            key={key}
            className="rounded-card border border-neutral-200 bg-white p-5 shadow-card dark:border-neutral-800 dark:bg-surface-container"
          >
            <div className="flex items-start justify-between gap-3">
              <p className="text-sm font-medium text-neutral-500 dark:text-neutral-400">
                {t(`dashboard.${key}`)}
              </p>
              <span className="grid h-9 w-9 place-items-center rounded-control bg-primary-50 text-primary-600 dark:bg-primary-700/30 dark:text-primary-200">
                <Icon size={19} weight="duotone" aria-hidden="true" />
              </span>
            </div>
            <p className="mt-5 text-3xl font-bold tracking-tight">{value}</p>
            <p className="mt-1 text-xs text-neutral-400 dark:text-neutral-500">
              {t('common.soon')}
            </p>
          </article>
        ))}
      </section>

      <div className="grid gap-4 lg:grid-cols-[1.35fr_0.65fr]">
        <section className="rounded-card border border-neutral-200 bg-white p-5 shadow-card dark:border-neutral-800 dark:bg-surface-container">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold">{t('dashboard.todayTitle')}</h2>
              <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
                {t('dashboard.todayText')}
              </p>
            </div>
            <CalendarCheck size={24} className="shrink-0 text-neutral-400" aria-hidden="true" />
          </div>
          <Link
            to="/habits"
            className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-primary-600 hover:underline dark:text-primary-300"
          >
            {t('dashboard.openHabits')}
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </section>

        <section className="rounded-card border border-neutral-200 bg-white p-5 shadow-card dark:border-neutral-800 dark:bg-surface-container">
          <div className="flex items-start gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-control bg-warning-100 text-warning-700 dark:bg-warning-700/20 dark:text-warning-100">
              <Sparkle size={20} weight="duotone" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-base font-semibold">{t('dashboard.activityTitle')}</h2>
              <p className="mt-1 text-sm leading-6 text-neutral-500 dark:text-neutral-400">
                {t('dashboard.activityText')}
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
