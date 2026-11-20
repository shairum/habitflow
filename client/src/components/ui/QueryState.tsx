import { ArrowClockwise, CircleNotch, WarningCircle } from '@phosphor-icons/react';
import { useTranslation } from 'react-i18next';
import type { ReactNode } from 'react';

import { Button } from './Button';

type QueryStateProps = {
  isLoading?: boolean;
  isError?: boolean;
  isEmpty?: boolean;
  onRetry?: () => void;
  empty?: ReactNode;
  children: ReactNode;
  rows?: number;
};

export function QueryState({
  isLoading,
  isError,
  isEmpty,
  onRetry,
  empty,
  children,
  rows = 3,
}: QueryStateProps) {
  const { t } = useTranslation();

  if (isLoading) {
    return (
      <div className="space-y-3" aria-label={t('query.loading')}>
        {Array.from({ length: rows }).map((_, index) => (
          <div
            key={index}
            className="h-16 animate-pulse rounded-control bg-neutral-200/70 dark:bg-neutral-800"
          />
        ))}
        <p className="text-sm text-neutral-500 dark:text-neutral-400">{t('query.loading')}</p>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="rounded-card border border-danger-100 bg-white p-6 text-center dark:border-danger-700 dark:bg-surface-container">
        <WarningCircle size={28} className="mx-auto text-danger-500" aria-hidden="true" />
        <h2 className="mt-3 text-base font-semibold text-neutral-900 dark:text-neutral-100">
          {t('common.errorTitle')}
        </h2>
        <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
          {t('common.errorText')}
        </p>
        {onRetry ? (
          <Button variant="secondary" className="mt-4" onClick={onRetry}>
            <ArrowClockwise size={16} aria-hidden="true" />
            {t('common.retry')}
          </Button>
        ) : null}
      </div>
    );
  }

  if (isEmpty) {
    return <>{empty ?? <p className="text-sm text-neutral-500">{t('query.empty')}</p>}</>;
  }

  return <>{children}</>;
}

export function QuerySpinner() {
  return (
    <div className="grid min-h-40 place-items-center" role="status">
      <CircleNotch size={28} className="animate-spin text-primary-500" aria-label="Loading" />
    </div>
  );
}
