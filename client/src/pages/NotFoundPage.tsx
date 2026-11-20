import { ArrowLeft } from '@phosphor-icons/react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';

import { buttonClass } from '../components/ui/buttonStyles';
import { useAuth } from '../hooks/useAuth';

export default function NotFoundPage() {
  const { t } = useTranslation();
  const { isAuthenticated } = useAuth();

  return (
    <main className="grid min-h-screen place-items-center bg-neutral-50 px-4 text-neutral-900 dark:bg-surface-low dark:text-neutral-100">
      <div className="w-full max-w-lg rounded-card border border-neutral-200 bg-white p-8 text-center shadow-card sm:p-12 dark:border-neutral-800 dark:bg-surface-container">
        <p className="text-6xl font-bold tracking-tighter text-primary-500 dark:text-primary-300">
          {t('notFound.code')}
        </p>
        <div className="mx-auto mt-4 h-0.5 w-12 bg-primary-200 dark:bg-primary-700" />
        <h1 className="mt-6 text-2xl font-bold tracking-tight">{t('notFound.title')}</h1>
        <p className="mt-3 text-sm leading-6 text-neutral-500 dark:text-neutral-400">
          {t('notFound.text')}
        </p>
        <Link to={isAuthenticated ? '/' : '/register'} className={buttonClass('primary', 'mt-7')}>
          <ArrowLeft size={16} aria-hidden="true" />
          {isAuthenticated ? t('notFound.home') : t('notFound.register')}
        </Link>
      </div>
    </main>
  );
}
