import { X } from '@phosphor-icons/react';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useParams } from 'react-router-dom';

type ModalKind = 'habit' | 'profile';

type PlaceholderModalProps = {
  kind: ModalKind;
};

export function PlaceholderModal({ kind }: PlaceholderModalProps) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams();
  const title =
    kind === 'profile' ? t('modal.editProfile') : id ? t('modal.editHabit') : t('modal.newHabit');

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
        aria-labelledby="modal-title"
        className="w-full max-w-xl rounded-t-card border border-neutral-200 bg-white p-6 shadow-pop sm:rounded-card dark:border-neutral-700 dark:bg-surface-container"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 id="modal-title" className="text-lg font-semibold">
              {title}
            </h2>
            <p className="mt-2 text-sm leading-6 text-neutral-500 dark:text-neutral-400">
              {t('modal.placeholder')}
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
      </section>
    </div>
  );
}
