import { CaretLeft, CaretRight, X } from '@phosphor-icons/react';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

import { ACHIEVEMENTS } from '../../data/achievements';
import { useAchievements } from '../../hooks/useAchievements';
import { useAuth } from '../../hooks/useAuth';
import { AchievementItem } from './AchievementItem';
import { QueryState } from '../ui/QueryState';

const PAGE_SIZE = 8;

export function AchievementsModal() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const achievementsQuery = useAchievements();
  const [page, setPage] = useState(1);
  const items = achievementsQuery.data ?? [];
  const totalPages = Math.ceil(items.length / PAGE_SIZE);
  const pageItems = items.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        navigate(-1);
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [navigate]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-neutral-900/50 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          navigate(-1);
        }
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="achievements-title"
        className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-t-card border border-neutral-200 bg-white p-6 shadow-pop sm:rounded-card dark:border-neutral-700 dark:bg-surface-container"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 id="achievements-title" className="text-xl font-bold tracking-tight">
              {t('achievements.title')}
            </h2>
            <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
              {t('achievements.unlockedCount', {
                unlocked: items.filter((item) => item.unlocked).length,
                total: ACHIEVEMENTS.length,
              })}
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="grid h-9 w-9 shrink-0 place-items-center rounded-control text-neutral-500 hover:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-neutral-800"
            aria-label={t('common.close')}
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>

        <div className="mt-5">
          <QueryState
            isLoading={achievementsQuery.isLoading}
            isError={achievementsQuery.isError}
            onRetry={() => void achievementsQuery.refetch()}
            rows={4}
          >
            <div className="space-y-2">
              {pageItems.map((item) => (
                <AchievementItem
                  key={item.id}
                  state={item}
                  timeZone={user?.timezone ?? 'Europe/Moscow'}
                  detailed
                />
              ))}
            </div>
          </QueryState>
        </div>

        {totalPages > 1 ? (
          <nav className="mt-5 flex items-center justify-center gap-1" aria-label="Pagination">
            <button
              type="button"
              onClick={() => setPage(1)}
              disabled={page === 1}
              className="grid h-8 w-8 place-items-center rounded-control text-xs font-semibold text-neutral-500 hover:bg-neutral-100 disabled:opacity-40 dark:text-neutral-400 dark:hover:bg-neutral-800"
            >
              «
            </button>
            <button
              type="button"
              onClick={() => setPage(Math.max(1, page - 1))}
              disabled={page === 1}
              className="grid h-8 w-8 place-items-center rounded-control hover:bg-neutral-100 disabled:opacity-40 dark:hover:bg-neutral-800"
            >
              <CaretLeft size={15} aria-hidden="true" />
            </button>
            {Array.from({ length: totalPages }, (_, index) => index + 1).map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => setPage(value)}
                aria-current={page === value ? 'page' : undefined}
                className={`grid h-8 min-w-8 place-items-center rounded-control px-2 text-xs font-semibold ${
                  page === value
                    ? 'bg-primary-500 text-white'
                    : 'text-neutral-500 hover:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-neutral-800'
                }`}
              >
                {value}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setPage(Math.min(totalPages, page + 1))}
              disabled={page === totalPages}
              className="grid h-8 w-8 place-items-center rounded-control hover:bg-neutral-100 disabled:opacity-40 dark:hover:bg-neutral-800"
            >
              <CaretRight size={15} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setPage(totalPages)}
              disabled={page === totalPages}
              className="grid h-8 w-8 place-items-center rounded-control text-xs font-semibold text-neutral-500 hover:bg-neutral-100 disabled:opacity-40 dark:text-neutral-400 dark:hover:bg-neutral-800"
            >
              »
            </button>
          </nav>
        ) : null}
      </section>
    </div>
  );
}
