import { CaretDown, Check, FunnelSimple } from '@phosphor-icons/react';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { CATEGORY_META } from '../../data/categoryMeta';

type CategoryFilterProps = {
  selected: string[];
  onChange: (categories: string[]) => void;
};

export function CategoryFilter({ selected, onChange }: CategoryFilterProps) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  function toggleCategory(category: string) {
    onChange(
      selected.includes(category)
        ? selected.filter((item) => item !== category)
        : [...selected, category],
    );
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="flex h-10 items-center gap-2 rounded-control border border-neutral-200 bg-white px-3 text-sm font-medium text-neutral-600 transition hover:bg-neutral-50 dark:border-neutral-700 dark:bg-surface-container dark:text-neutral-300 dark:hover:bg-neutral-800"
        aria-expanded={open}
        aria-haspopup="listbox"
      >
        <FunnelSimple size={16} aria-hidden="true" />
        {t('habits.categories')}
        {selected.length > 0 ? (
          <span className="grid h-5 min-w-5 place-items-center rounded-full bg-primary-500 px-1 text-[10px] font-bold text-white">
            {selected.length}
          </span>
        ) : null}
        <CaretDown size={13} className="text-neutral-400" aria-hidden="true" />
      </button>

      {open ? (
        <div
          className="absolute left-0 z-30 mt-2 w-56 rounded-card border border-neutral-200 bg-white p-2 shadow-pop dark:border-neutral-700 dark:bg-surface-container"
          role="listbox"
          aria-multiselectable="true"
        >
          {Object.entries(CATEGORY_META).map(([category, meta]) => {
            const Icon = meta.icon;
            const isSelected = selected.includes(category);

            return (
              <button
                key={category}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => toggleCategory(category)}
                className="flex w-full items-center gap-2.5 rounded-control px-2 py-2 text-left text-sm text-neutral-700 transition hover:bg-neutral-50 dark:text-neutral-200 dark:hover:bg-neutral-800"
              >
                <span
                  className={`grid h-4 w-4 place-items-center rounded border ${
                    isSelected
                      ? 'border-primary-500 bg-primary-500 text-white'
                      : 'border-neutral-300 dark:border-neutral-600'
                  }`}
                >
                  {isSelected ? <Check size={11} weight="bold" aria-hidden="true" /> : null}
                </span>
                <Icon size={16} className="text-neutral-400" aria-hidden="true" />
                {t(`categories.${category}`)}
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
