import { Check } from '@phosphor-icons/react';
import { Link } from 'react-router-dom';

type LogoProps = {
  compact?: boolean;
};

export function Logo({ compact = false }: LogoProps) {
  return (
    <Link
      to="/"
      className="group inline-flex items-center gap-3 rounded-control focus-visible:outline-offset-4"
      aria-label="HabitFlow"
    >
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-control bg-primary-500 text-white shadow-sm transition group-hover:bg-primary-600">
        <Check size={21} weight="bold" aria-hidden="true" />
      </span>
      {!compact ? (
        <span className="leading-tight">
          <span className="block text-[17px] font-bold tracking-tight text-neutral-900 dark:text-neutral-50">
            HabitFlow
          </span>
          <span className="block text-[11px] font-medium text-neutral-500 dark:text-neutral-400">
            habit tracker
          </span>
        </span>
      ) : null}
    </Link>
  );
}
