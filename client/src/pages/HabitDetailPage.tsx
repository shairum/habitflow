import { ArrowLeft, CalendarBlank, PencilSimple } from '@phosphor-icons/react';
import { useTranslation } from 'react-i18next';
import { Link, Outlet, useParams } from 'react-router-dom';

import { PageHeader } from '../components/ui/PageHeader';
import { buttonClass } from '../components/ui/buttonStyles';

export default function HabitDetailPage() {
  const { t } = useTranslation();
  const { id } = useParams();

  return (
    <div className="space-y-6">
      <Link
        to="/habits"
        className="inline-flex items-center gap-2 text-sm font-semibold text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100"
      >
        <ArrowLeft size={16} aria-hidden="true" />
        {t('detail.back')}
      </Link>

      <PageHeader
        title={`${t('detail.title')} #${id ?? '—'}`}
        description={t('detail.placeholder')}
        actions={
          <Link to={`/habits/${id ?? ''}/edit`} className={buttonClass('secondary')}>
            <PencilSimple size={16} aria-hidden="true" />
            {t('detail.edit')}
          </Link>
        }
      />

      <section className="rounded-card border border-neutral-200 bg-white p-6 shadow-card dark:border-neutral-800 dark:bg-surface-container">
        <CalendarBlank size={28} className="text-primary-500" aria-hidden="true" />
        <p className="mt-4 text-sm leading-6 text-neutral-500 dark:text-neutral-400">
          {t('common.soon')}
        </p>
      </section>

      <Outlet />
    </div>
  );
}
