import { ChartLineUp, CheckCircle, ListChecks } from '@phosphor-icons/react';
import type { Icon } from '@phosphor-icons/react';
import { useTranslation } from 'react-i18next';

import { useDashboardKpi } from '../../hooks/useDashboard';
import type { DashboardKpi } from '../../types/dashboard';
import { QueryState } from '../ui/QueryState';

type KpiCardProps = {
  label: string;
  value: string;
  hint: string;
  icon: Icon;
  hintTone?: 'neutral' | 'positive' | 'negative';
};

function KpiCard({ label, value, hint, icon: IconComponent, hintTone = 'neutral' }: KpiCardProps) {
  const tone = {
    neutral: 'text-neutral-500 dark:text-neutral-400',
    positive: 'text-success-600 dark:text-success-500',
    negative: 'text-danger-600 dark:text-danger-400',
  }[hintTone];

  return (
    <article className="rounded-card border border-neutral-200 bg-white p-5 shadow-card dark:border-neutral-800 dark:bg-surface-container">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-neutral-500 dark:text-neutral-400">{label}</p>
        <span className="grid h-9 w-9 place-items-center rounded-control bg-primary-50 text-primary-600 dark:bg-primary-700/30 dark:text-primary-200">
          <IconComponent size={19} weight="duotone" aria-hidden="true" />
        </span>
      </div>
      <p className="mt-5 text-3xl font-bold tracking-tight">{value}</p>
      <p className={`mt-1 text-xs ${tone}`}>{hint}</p>
    </article>
  );
}

export function KpiCards() {
  const kpiQuery = useDashboardKpi();

  return (
    <QueryState
      isLoading={kpiQuery.isLoading}
      isError={kpiQuery.isError}
      onRetry={() => void kpiQuery.refetch()}
      rows={3}
    >
      {kpiQuery.data ? <KpiGrid kpi={kpiQuery.data} /> : null}
    </QueryState>
  );
}

function KpiGrid({ kpi }: { kpi: DashboardKpi }) {
  const { t } = useTranslation();
  const weekPercent = kpi.weekProgress.percent;
  const dynamics = kpi.weekDynamics;
  const dynamicsText =
    dynamics === null
      ? '—'
      : dynamics === 0
        ? t('dashboard.dynamicsFlat')
        : dynamics > 0
          ? t('dashboard.dynamicsUp', { value: dynamics })
          : t('dashboard.dynamicsDown', { value: Math.abs(dynamics) });

  return (
    <div className="grid gap-4 sm:grid-cols-3">
      <KpiCard
        label={t('dashboard.kpiTotal')}
        value={String(kpi.totalHabits)}
        hint={t('dashboard.archivedCount', { count: kpi.archivedHabits })}
        icon={ListChecks}
      />
      <KpiCard
        label={t('dashboard.kpiDone')}
        value={String(kpi.doneToday)}
        hint={t('dashboard.remaining', { count: kpi.remainingToday })}
        icon={CheckCircle}
      />
      <KpiCard
        label={t('dashboard.kpiWeek')}
        value={weekPercent === null ? '—' : `${weekPercent}%`}
        hint={dynamicsText}
        icon={ChartLineUp}
        hintTone={
          dynamics === null || dynamics === 0 ? 'neutral' : dynamics > 0 ? 'positive' : 'negative'
        }
      />
    </div>
  );
}
