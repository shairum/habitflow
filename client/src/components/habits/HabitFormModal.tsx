import { zodResolver } from '@hookform/resolvers/zod';
import { Bell, CalendarCheck, X } from '@phosphor-icons/react';
import { useEffect, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useNavigate, useParams } from 'react-router-dom';

import { HABIT_CATEGORIES, habitFormSchema, type HabitFormValues } from '../../schemas/habit';
import { useCreateHabit, useHabit, useUpdateHabit } from '../../hooks/useHabits';
import { Button } from '../ui/Button';

type DayKey = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun';

const DAY_KEYS: DayKey[] = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];

export function HabitFormModal() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams();
  const habitId = id ? Number(id) : undefined;
  const isEdit = habitId !== undefined;
  const habitQuery = useHabit(habitId);
  const createMutation = useCreateHabit();
  const updateMutation = useUpdateHabit(habitId ?? 0);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    control,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<HabitFormValues>({
    resolver: zodResolver(habitFormSchema),
    defaultValues: {
      title: '',
      category: 'health',
      daysOfWeek: [0, 1, 2, 3, 4, 5, 6],
      reminderEnabled: false,
      reminderTime: null,
    },
  });

  useEffect(() => {
    if (habitQuery.data?.habit) {
      const habit = habitQuery.data.habit;
      reset({
        title: habit.title,
        category: habit.category as HabitFormValues['category'],
        daysOfWeek: habit.daysOfWeek,
        reminderEnabled: habit.reminderEnabled,
        reminderTime: habit.reminderTime,
      });
    }
  }, [habitQuery.data, reset]);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        navigate(-1);
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [navigate]);

  const days = useWatch({ control, name: 'daysOfWeek' }) ?? [];
  const reminderEnabled = useWatch({ control, name: 'reminderEnabled' });

  function toggleDay(day: number) {
    const next = days.includes(day)
      ? days.filter((item) => item !== day)
      : [...days, day].sort((left, right) => left - right);
    setValue('daysOfWeek', next, { shouldValidate: true, shouldDirty: true });
  }

  function toggleEveryDay() {
    setValue('daysOfWeek', days.length === 7 ? [] : [0, 1, 2, 3, 4, 5, 6], {
      shouldValidate: true,
      shouldDirty: true,
    });
  }

  async function onSubmit(values: HabitFormValues) {
    setServerError(null);
    const payload = {
      title: values.title.trim(),
      category: values.category,
      daysOfWeek: values.daysOfWeek,
      reminderEnabled: values.reminderEnabled,
      reminderTime: values.reminderTime ?? null,
    };

    try {
      if (isEdit) {
        await updateMutation.mutateAsync(payload);
      } else {
        await createMutation.mutateAsync(payload);
      }
      navigate(-1);
    } catch {
      setServerError(t('habitForm.error'));
    }
  }

  const saving = isSubmitting || createMutation.isPending || updateMutation.isPending;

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
        aria-labelledby="habit-form-title"
        className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-t-card border border-neutral-200 bg-white p-6 shadow-pop sm:rounded-card dark:border-neutral-700 dark:bg-surface-container"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 id="habit-form-title" className="text-xl font-bold tracking-tight">
              {isEdit ? t('habitForm.editTitle') : t('habitForm.newTitle')}
            </h2>
            <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
              {isEdit ? t('habitForm.editSubtitle') : t('habitForm.newSubtitle')}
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

        {isEdit && habitQuery.isLoading ? (
          <p className="mt-8 text-sm text-neutral-500">{t('query.loading')}</p>
        ) : (
          <form
            className="mt-6 space-y-5"
            onSubmit={handleSubmit(onSubmit)}
            aria-label={isEdit ? t('habitForm.editTitle') : t('habitForm.newTitle')}
          >
            <p className="text-xs text-neutral-400 dark:text-neutral-500">
              {t('habitForm.requiredHint')}
            </p>
            <label className="block">
              <span className="mb-1.5 block text-sm font-semibold">
                {t('habitForm.title')} <span className="text-danger-500">*</span>
              </span>
              <input
                {...register('title')}
                autoFocus
                maxLength={100}
                aria-required="true"
                aria-invalid={Boolean(errors.title)}
                placeholder={t('habitForm.titlePlaceholder')}
                className="h-11 w-full rounded-control border border-neutral-200 bg-white px-3 text-sm outline-none transition focus:border-primary-500 focus:ring-2 focus:ring-primary-100 dark:border-neutral-700 dark:bg-neutral-800 dark:focus:border-primary-400 dark:focus:ring-primary-700/30"
              />
              {!errors.title ? (
                <span className="mt-1 block text-[11px] text-neutral-400 dark:text-neutral-500">
                  {t('habitForm.titleHint')}
                </span>
              ) : null}
              {errors.title ? (
                <span className="mt-1 block text-xs text-danger-600 dark:text-danger-400">
                  {t('habitForm.titleError')}
                </span>
              ) : null}
            </label>

            <label className="block">
              <span className="mb-1.5 block text-sm font-semibold">
                {t('habitForm.category')} <span className="text-danger-500">*</span>
              </span>
              <select
                {...register('category')}
                aria-required="true"
                className="h-11 w-full rounded-control border border-neutral-200 bg-white px-3 text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100 dark:border-neutral-700 dark:bg-neutral-800 dark:focus:border-primary-400 dark:focus:ring-primary-700/30"
              >
                {HABIT_CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {t(`categories.${category}`)}
                  </option>
                ))}
              </select>
            </label>

            <div>
              <div className="flex items-center justify-between gap-3">
                <span className="flex items-center gap-2 text-sm font-semibold">
                  <CalendarCheck size={18} className="text-primary-500" aria-hidden="true" />
                  {t('habitForm.days')} <span className="text-danger-500">*</span>
                </span>
                <button
                  type="button"
                  onClick={toggleEveryDay}
                  className={`rounded-full px-2.5 py-1 text-xs font-semibold transition ${
                    days.length === 7
                      ? 'bg-primary-100 text-primary-700 dark:bg-primary-700/40 dark:text-primary-100'
                      : 'text-neutral-500 hover:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-neutral-800'
                  }`}
                >
                  {t('habitForm.everyDay')}
                </button>
              </div>
              <div className="mt-2 grid grid-cols-7 gap-1.5">
                {DAY_KEYS.map((key, index) => {
                  const selected = days.includes(index);
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => toggleDay(index)}
                      aria-pressed={selected}
                      className={`rounded-control border py-2 text-xs font-semibold transition ${
                        selected
                          ? 'border-primary-500 bg-primary-50 text-primary-700 dark:bg-primary-700/30 dark:text-primary-100'
                          : 'border-neutral-200 text-neutral-500 hover:border-neutral-300 dark:border-neutral-700 dark:text-neutral-400 dark:hover:border-neutral-600'
                      }`}
                    >
                      {t(`weekdays.${key}`)}
                    </button>
                  );
                })}
              </div>
              <span className="mt-1 block text-[11px] text-neutral-400 dark:text-neutral-500">
                {t('habitForm.daysHint')}
              </span>
              {errors.daysOfWeek ? (
                <span className="mt-1 block text-xs text-danger-600 dark:text-danger-400">
                  {t('habitForm.daysError')}
                </span>
              ) : null}
            </div>

            <div className="rounded-control border border-neutral-200 p-3 dark:border-neutral-700">
              <label className="flex items-center justify-between gap-3">
                <span className="flex items-center gap-2 text-sm font-semibold">
                  <Bell size={17} className="text-primary-500" aria-hidden="true" />
                  {t('habitForm.reminder')}
                </span>
                <input
                  type="checkbox"
                  {...register('reminderEnabled')}
                  className="h-4 w-4 rounded border-neutral-300 text-primary-600 focus:ring-primary-500 dark:border-neutral-600 dark:bg-neutral-800"
                />
              </label>
              {reminderEnabled ? (
                <label className="mt-3 block">
                  <span className="mb-1.5 block text-xs font-semibold text-neutral-500 dark:text-neutral-400">
                    {t('habitForm.reminderTime')}
                  </span>
                  <input
                    type="time"
                    {...register('reminderTime', {
                      setValueAs: (value: string) => (value === '' ? null : value),
                    })}
                    className="h-10 w-full rounded-control border border-neutral-200 bg-white px-3 text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100 dark:border-neutral-700 dark:bg-neutral-800 dark:focus:border-primary-400 dark:focus:ring-primary-700/30"
                  />
                  {errors.reminderTime ? (
                    <span className="mt-1 block text-xs text-danger-600 dark:text-danger-400">
                      {t('habitForm.reminderError')}
                    </span>
                  ) : null}
                </label>
              ) : null}
            </div>

            {serverError ? (
              <p
                className="rounded-control bg-danger-100 px-3 py-2 text-sm text-danger-700 dark:bg-danger-700/20 dark:text-danger-100"
                role="alert"
              >
                {serverError}
              </p>
            ) : null}

            <div className="flex flex-col-reverse gap-2 border-t border-neutral-200 pt-4 sm:flex-row sm:justify-end dark:border-neutral-700">
              <Button type="button" variant="secondary" onClick={() => navigate(-1)}>
                {t('habitForm.cancel')}
              </Button>
              <Button type="submit" disabled={saving}>
                {saving
                  ? t('common.loading')
                  : isEdit
                    ? t('habitForm.save')
                    : t('habitForm.create')}
              </Button>
            </div>
          </form>
        )}
      </section>
    </div>
  );
}
