import { CaretLeft, CaretRight, ListChecks, Plus, MagnifyingGlass } from '@phosphor-icons/react';
import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, Outlet } from 'react-router-dom';

import { CategoryFilter } from '../components/habits/CategoryFilter';
import { HabitCard } from '../components/habits/HabitCard';
import { EmptyState } from '../components/ui/EmptyState';
import { PageHeader } from '../components/ui/PageHeader';
import { QueryState } from '../components/ui/QueryState';
import { buttonClass } from '../components/ui/buttonStyles';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { useDashboardKpi } from '../hooks/useDashboard';
import { useArchiveHabit, useDeleteHabit, useHabits } from '../hooks/useHabits';
import { useDebouncedValue } from '../hooks/useDebouncedValue';
import type { Habit } from '../types/habits';
import type { HabitListQuery } from '../services/habits';

const PAGE_SIZE = 5;

type Status = HabitListQuery['status'];
type Sort = 'streak_desc' | 'streak_asc';

const statuses: Status[] = ['all', 'active', 'archived'];

export default function HabitsPage() {
  const { t } = useTranslation();
  const [search, setSearch] = useState('');
  const [categories, setCategories] = useState<string[]>([]);
  const [status, setStatus] = useState<Status>('active');
  const [sort, setSort] = useState<Sort>('streak_desc');
  const [page, setPage] = useState(1);
  const [habitToDelete, setHabitToDelete] = useState<Habit | null>(null);
  const debouncedSearch = useDebouncedValue(search);
  const habitsQuery = useHabits({
    page,
    limit: PAGE_SIZE,
    search: debouncedSearch || undefined,
    categories,
    status,
    sort,
  });
  const kpiQuery = useDashboardKpi();
  const deleteMutation = useDeleteHabit();
  const { mutate: archiveMutate, isPending: archivePending } = useArchiveHabit();
  const items = habitsQuery.data?.items ?? [];
  const total = habitsQuery.data?.total ?? 0;
  const totalPages = habitsQuery.data?.totalPages ?? 0;
  const from = total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const to = Math.min(page * PAGE_SIZE, total);
  const hasFilters = Boolean(search.trim()) || categories.length > 0 || status !== 'active';

  const handleSearch = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  const handleCategories = (next: string[]) => {
    setCategories(next);
    setPage(1);
  };

  const handleStatus = (next: Status) => {
    setStatus(next);
    setPage(1);
  };

  const handleSort = (next: Sort) => {
    setSort(next);
    setPage(1);
  };

  const resetFilters = () => {
    setSearch('');
    setCategories([]);
    setStatus('active');
    setSort('streak_desc');
    setPage(1);
  };

  const handleArchive = useCallback(
    (habit: Habit) => {
      archiveMutate({ id: habit.id, archived: !habit.isArchived });
    },
    [archiveMutate],
  );

  const handleDelete = useCallback((habit: Habit) => {
    setHabitToDelete(habit);
  }, []);

  async function confirmDelete() {
    if (!habitToDelete) {
      return;
    }

    await deleteMutation.mutateAsync(habitToDelete.id);
    setHabitToDelete(null);
    if (items.length === 1 && page > 1) {
      setPage(page - 1);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={t('habits.title')}
        description={t('habits.counter', {
          total: kpiQuery.data?.totalHabits ?? '—',
          done: kpiQuery.data?.doneToday ?? '—',
        })}
        actions={
          <Link to="/habits/new" className={buttonClass('primary')}>
            <Plus size={17} weight="bold" aria-hidden="true" />
            {t('habits.add')}
          </Link>
        }
      />

      <section className="space-y-3">
        <div className="flex flex-col gap-2 md:flex-row">
          <label className="relative min-w-0 flex-1">
            <span className="sr-only">{t('habits.searchPlaceholder')}</span>
            <MagnifyingGlass
              size={17}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400"
              aria-hidden="true"
            />
            <input
              value={search}
              onChange={(event) => handleSearch(event.target.value)}
              placeholder={t('habits.searchPlaceholder')}
              className="h-10 w-full rounded-control border border-neutral-200 bg-white pl-9 pr-3 text-sm outline-none transition focus:border-primary-500 focus:ring-2 focus:ring-primary-100 dark:border-neutral-700 dark:bg-surface-container dark:focus:border-primary-400 dark:focus:ring-primary-700/30"
            />
          </label>
          <div className="flex flex-wrap gap-2">
            <CategoryFilter selected={categories} onChange={handleCategories} />
            <label className="relative">
              <span className="sr-only">{t('habits.sort')}</span>
              <select
                value={sort}
                onChange={(event) => handleSort(event.target.value as Sort)}
                className="h-10 rounded-control border border-neutral-200 bg-white px-3 text-sm font-medium text-neutral-600 outline-none focus:border-primary-500 dark:border-neutral-700 dark:bg-surface-container dark:text-neutral-300"
              >
                <option value="streak_desc">{t('habits.sortStreakDesc')}</option>
                <option value="streak_asc">{t('habits.sortStreakAsc')}</option>
              </select>
            </label>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex rounded-control border border-neutral-200 bg-white p-1 dark:border-neutral-700 dark:bg-surface-container">
            {statuses.map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => handleStatus(value)}
                aria-pressed={status === value}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                  status === value
                    ? 'bg-primary-50 text-primary-700 dark:bg-primary-700/30 dark:text-primary-100'
                    : 'text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100'
                }`}
              >
                {t(`habits.status${value.charAt(0).toUpperCase()}${value.slice(1)}`)}
              </button>
            ))}
          </div>
          <span className="text-xs text-neutral-500 dark:text-neutral-400">
            {t('habits.shown', { from, to, total })}
          </span>
        </div>
      </section>

      <QueryState
        isLoading={habitsQuery.isLoading}
        isError={habitsQuery.isError}
        onRetry={() => void habitsQuery.refetch()}
        isEmpty={!habitsQuery.isLoading && !habitsQuery.isError && items.length === 0}
        rows={3}
        empty={
          <EmptyState
            icon={ListChecks}
            title={hasFilters ? t('habits.noResultsTitle') : t('habits.emptyTitle')}
            text={hasFilters ? t('habits.noResultsText') : t('habits.emptyText')}
            action={
              hasFilters ? (
                <button type="button" className={buttonClass('secondary')} onClick={resetFilters}>
                  {t('habits.resetFilters')}
                </button>
              ) : (
                <Link to="/habits/new" className={buttonClass('primary')}>
                  <Plus size={17} weight="bold" aria-hidden="true" />
                  {t('habits.add')}
                </Link>
              )
            }
          />
        }
      >
        <div className="space-y-3">
          {items.map((habit) => (
            <HabitCard
              key={habit.id}
              habit={habit}
              archivePending={archivePending}
              onArchive={handleArchive}
              onDelete={handleDelete}
            />
          ))}
        </div>

        {totalPages > 1 ? (
          <nav
            className="flex flex-wrap items-center justify-center gap-1 pt-2"
            aria-label="Pagination"
          >
            <button
              type="button"
              onClick={() => setPage(1)}
              disabled={page === 1}
              className="grid h-8 w-8 place-items-center rounded-control text-xs font-semibold text-neutral-500 hover:bg-neutral-100 disabled:opacity-40 dark:text-neutral-400 dark:hover:bg-neutral-800"
              aria-label="First page"
            >
              «
            </button>
            <button
              type="button"
              onClick={() => setPage(Math.max(1, page - 1))}
              disabled={page === 1}
              className="grid h-8 w-8 place-items-center rounded-control hover:bg-neutral-100 disabled:opacity-40 dark:hover:bg-neutral-800"
              aria-label="Previous page"
            >
              <CaretLeft size={15} aria-hidden="true" />
            </button>
            {Array.from({ length: totalPages }, (_, index) => index + 1)
              .filter((value) => value === 1 || value === totalPages || Math.abs(value - page) <= 2)
              .map((value, index, pages) => (
                <span key={value} className="flex items-center gap-1">
                  {index > 0 && value - pages[index - 1] > 1 ? (
                    <span className="px-1 text-xs text-neutral-400">…</span>
                  ) : null}
                  <button
                    type="button"
                    onClick={() => setPage(value)}
                    aria-current={page === value ? 'page' : undefined}
                    className={`grid h-8 min-w-8 place-items-center rounded-control px-2 text-xs font-semibold transition ${
                      page === value
                        ? 'bg-primary-500 text-white'
                        : 'text-neutral-500 hover:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-neutral-800'
                    }`}
                  >
                    {value}
                  </button>
                </span>
              ))}
            <button
              type="button"
              onClick={() => setPage(Math.min(totalPages, page + 1))}
              disabled={page === totalPages}
              className="grid h-8 w-8 place-items-center rounded-control hover:bg-neutral-100 disabled:opacity-40 dark:hover:bg-neutral-800"
              aria-label="Next page"
            >
              <CaretRight size={15} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setPage(totalPages)}
              disabled={page === totalPages}
              className="grid h-8 w-8 place-items-center rounded-control text-xs font-semibold text-neutral-500 hover:bg-neutral-100 disabled:opacity-40 dark:text-neutral-400 dark:hover:bg-neutral-800"
              aria-label="Last page"
            >
              »
            </button>
          </nav>
        ) : null}
      </QueryState>

      <ConfirmDialog
        open={habitToDelete !== null}
        title={t('habits.confirmDeleteTitle')}
        text={habitToDelete ? t('habits.confirmDeleteText', { title: habitToDelete.title }) : ''}
        confirmLabel={t('habits.confirmDelete')}
        cancelLabel={t('confirm.cancel')}
        isLoading={deleteMutation.isPending}
        onConfirm={() => void confirmDelete()}
        onCancel={() => setHabitToDelete(null)}
      />

      <Outlet />
    </div>
  );
}
