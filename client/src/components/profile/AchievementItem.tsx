import { LockKey, Medal } from '@phosphor-icons/react';
import { useTranslation } from 'react-i18next';

import { getAchievementMeta, RARITY_CLASSES } from '../../data/achievements';
import type { AchievementState } from '../../types/achievements';

type AchievementItemProps = {
  state: AchievementState;
  timeZone: string;
  detailed?: boolean;
};

export function AchievementItem({ state, timeZone, detailed = false }: AchievementItemProps) {
  const { t, i18n } = useTranslation();
  const meta = getAchievementMeta(state.id);
  const locale = i18n.language === 'en' ? 'en-US' : 'ru-RU';
  const copy = meta
    ? i18n.language === 'en'
      ? meta.en
      : meta.ru
    : { title: state.id, description: '' };
  const progress = state.progress;
  const progressPercent = progress
    ? Math.min(100, Math.round((progress.current / Math.max(1, progress.target)) * 100))
    : 0;
  const unlockedAt = state.unlockedAt
    ? new Intl.DateTimeFormat(locale, {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        timeZone,
      }).format(new Date(state.unlockedAt))
    : null;

  return (
    <article
      className={`flex items-start gap-3 rounded-control border px-3 py-3 ${
        state.unlocked
          ? 'border-neutral-100 bg-white dark:border-neutral-800 dark:bg-neutral-800/40'
          : 'border-neutral-100 bg-neutral-50/70 dark:border-neutral-800 dark:bg-neutral-800/20'
      }`}
    >
      <span
        className={`grid h-10 w-10 shrink-0 place-items-center rounded-control ${
          state.unlocked
            ? meta
              ? RARITY_CLASSES[meta.rarity]
              : RARITY_CLASSES.common
            : 'bg-neutral-100 text-neutral-400 dark:bg-neutral-800 dark:text-neutral-500'
        }`}
      >
        {state.unlocked ? (
          <Medal size={21} weight="duotone" aria-hidden="true" />
        ) : (
          <LockKey size={19} aria-hidden="true" />
        )}
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <h3
            className={`text-sm font-semibold ${state.unlocked ? '' : 'text-neutral-500 dark:text-neutral-400'}`}
          >
            {copy.title}
          </h3>
          <span className="text-[11px] text-neutral-400 dark:text-neutral-500">
            {unlockedAt ?? t('achievements.locked')}
          </span>
        </div>
        {detailed ? (
          <p className="mt-1 text-xs leading-5 text-neutral-500 dark:text-neutral-400">
            {copy.description}
          </p>
        ) : null}
        {!state.unlocked && progress ? (
          <div className="mt-2">
            <div className="h-1.5 overflow-hidden rounded-full bg-neutral-200 dark:bg-neutral-700">
              <div
                className="h-full rounded-full bg-primary-400"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <p className="mt-1 text-[11px] text-neutral-400 dark:text-neutral-500">
              {progress.current} / {progress.target}
            </p>
          </div>
        ) : null}
      </div>
    </article>
  );
}
