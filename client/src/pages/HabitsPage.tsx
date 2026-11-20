import { ListChecks, Plus } from '@phosphor-icons/react';
import { useTranslation } from 'react-i18next';
import { Link, Outlet } from 'react-router-dom';

import { EmptyState } from '../components/ui/EmptyState';
import { PageHeader } from '../components/ui/PageHeader';
import { QueryState } from '../components/ui/QueryState';
import { buttonClass } from '../components/ui/buttonStyles';

export default function HabitsPage() {
  const { t } = useTranslation();

  return (
    <div className="space-y-6">
      <PageHeader
        title={t('habits.title')}
        description={t('habits.subtitle')}
        actions={
          <Link to="/habits/new" className={buttonClass('primary')}>
            <Plus size={17} weight="bold" aria-hidden="true" />
            {t('habits.add')}
          </Link>
        }
      />

      <QueryState
        isEmpty
        empty={
          <EmptyState
            icon={ListChecks}
            title={t('habits.emptyTitle')}
            text={t('habits.emptyText')}
            action={
              <Link to="/habits/new" className={buttonClass('primary')}>
                <Plus size={17} weight="bold" aria-hidden="true" />
                {t('habits.add')}
              </Link>
            }
          />
        }
      >
        {null}
      </QueryState>

      <p className="text-xs leading-5 text-neutral-400 dark:text-neutral-500">
        {t('habits.filters')}
      </p>
      <Outlet />
    </div>
  );
}
