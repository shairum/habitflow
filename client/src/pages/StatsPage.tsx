import { ChartBar } from '@phosphor-icons/react';
import { useTranslation } from 'react-i18next';

import { PageHeader } from '../components/ui/PageHeader';

export default function StatsPage() {
  const { t } = useTranslation();

  return (
    <div className="space-y-6">
      <PageHeader title={t('stats.title')} description={t('stats.subtitle')} />

      <section className="rounded-card border border-neutral-200 bg-white p-8 text-center shadow-card dark:border-neutral-800 dark:bg-surface-container">
        <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-primary-50 text-primary-600 dark:bg-primary-700/30 dark:text-primary-200">
          <ChartBar size={32} weight="duotone" aria-hidden="true" />
        </span>
        <p className="mt-5 text-sm leading-6 text-neutral-500 dark:text-neutral-400">
          {t('stats.placeholder')}
        </p>
      </section>
    </div>
  );
}
