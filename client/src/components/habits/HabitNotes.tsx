import { PaperPlaneTilt, Trash } from '@phosphor-icons/react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useCreateHabitNote, useDeleteHabitNote, useHabitNotes } from '../../hooks/useHabits';
import { Button } from '../ui/Button';
import { QueryState } from '../ui/QueryState';

type HabitNotesProps = {
  habitId: number;
  timeZone: string;
};

export function HabitNotes({ habitId, timeZone }: HabitNotesProps) {
  const { t, i18n } = useTranslation();
  const notesQuery = useHabitNotes(habitId);
  const createNote = useCreateHabitNote(habitId);
  const deleteNote = useDeleteHabitNote(habitId);
  const [text, setText] = useState('');
  const [error, setError] = useState<string | null>(null);
  const locale = i18n.language === 'en' ? 'en-US' : 'ru-RU';
  const notes = notesQuery.data?.items ?? [];

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = text.trim();

    if (!value) {
      return;
    }

    setError(null);

    try {
      await createNote.mutateAsync(value);
      setText('');
    } catch {
      setError(t('detail.noteError'));
    }
  }

  return (
    <section className="rounded-card border border-neutral-200 bg-white p-5 shadow-card dark:border-neutral-800 dark:bg-surface-container">
      <h2 className="text-base font-semibold">{t('detail.notes')}</h2>
      <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
        {t('detail.notesSubtitle')}
      </p>

      <div className="mt-5">
        <QueryState
          isLoading={notesQuery.isLoading}
          isError={notesQuery.isError}
          onRetry={() => void notesQuery.refetch()}
          isEmpty={!notesQuery.isLoading && !notesQuery.isError && notes.length === 0}
          rows={2}
          empty={
            <p className="text-sm text-neutral-500 dark:text-neutral-400">
              {t('detail.notesEmpty')}
            </p>
          }
        >
          <div className="space-y-3">
            {notes.map((note) => (
              <article
                key={note.id}
                className="group rounded-control border border-neutral-100 bg-neutral-50 px-3 py-2.5 dark:border-neutral-800 dark:bg-neutral-800/60"
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="min-w-0 flex-1 whitespace-pre-wrap break-words text-sm leading-6 text-neutral-700 dark:text-neutral-200">
                    {note.text}
                  </p>
                  <button
                    type="button"
                    onClick={() => void deleteNote.mutateAsync(note.id)}
                    disabled={deleteNote.isPending}
                    className="grid h-7 w-7 shrink-0 place-items-center rounded-control text-neutral-400 opacity-0 transition hover:bg-danger-100 hover:text-danger-600 group-hover:opacity-100 focus-visible:opacity-100 dark:hover:bg-danger-700/20 dark:hover:text-danger-300"
                    aria-label={t('detail.deleteNote')}
                  >
                    <Trash size={15} aria-hidden="true" />
                  </button>
                </div>
                <time
                  className="mt-1 block text-[11px] text-neutral-400 dark:text-neutral-500"
                  dateTime={note.createdAt}
                >
                  {new Intl.DateTimeFormat(locale, {
                    day: 'numeric',
                    month: 'short',
                    timeZone,
                  }).format(new Date(note.createdAt))}
                </time>
              </article>
            ))}
          </div>
        </QueryState>
      </div>

      <form
        className="mt-5 border-t border-neutral-100 pt-4 dark:border-neutral-800"
        onSubmit={handleSubmit}
      >
        <textarea
          value={text}
          onChange={(event) => setText(event.target.value)}
          maxLength={1000}
          rows={3}
          placeholder={t('detail.notePlaceholder')}
          className="w-full resize-none rounded-control border border-neutral-200 bg-white px-3 py-2 text-sm outline-none transition focus:border-primary-500 focus:ring-2 focus:ring-primary-100 dark:border-neutral-700 dark:bg-neutral-800 dark:focus:border-primary-400 dark:focus:ring-primary-700/30"
        />
        {error ? (
          <p className="mt-1 text-xs text-danger-600 dark:text-danger-400" role="alert">
            {error}
          </p>
        ) : null}
        <div className="mt-3 flex items-center justify-between gap-3">
          <span className="text-[11px] text-neutral-400 dark:text-neutral-500">
            {t('detail.notePrivate')}
          </span>
          <Button
            type="submit"
            className="h-9 px-3 text-xs"
            disabled={!text.trim() || createNote.isPending}
          >
            <PaperPlaneTilt size={15} weight="fill" aria-hidden="true" />
            {createNote.isPending ? t('common.loading') : t('detail.saveNote')}
          </Button>
        </div>
      </form>
    </section>
  );
}
