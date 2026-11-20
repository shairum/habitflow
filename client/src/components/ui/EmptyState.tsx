import type { Icon } from '@phosphor-icons/react';
import type { ReactNode } from 'react';

type EmptyStateProps = {
  icon: Icon;
  title: string;
  text: string;
  action?: ReactNode;
};

export function EmptyState({ icon: IconComponent, title, text, action }: EmptyStateProps) {
  return (
    <div className="rounded-card border border-dashed border-neutral-300 bg-white px-6 py-12 text-center dark:border-neutral-700 dark:bg-surface-container">
      <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-primary-50 text-primary-600 dark:bg-primary-700/30 dark:text-primary-200">
        <IconComponent size={28} weight="duotone" aria-hidden="true" />
      </span>
      <h2 className="mt-4 text-lg font-semibold">{title}</h2>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-neutral-500 dark:text-neutral-400">
        {text}
      </p>
      {action ? <div className="mt-5 flex justify-center">{action}</div> : null}
    </div>
  );
}
