type AvatarProps = {
  name: string;
  size?: 'sm' | 'md' | 'lg';
};

const sizes = {
  sm: 'h-8 w-8 text-xs',
  md: 'h-10 w-10 text-sm',
  lg: 'h-20 w-20 text-2xl',
};

export function Avatar({ name, size = 'md' }: AvatarProps) {
  const initial = name.trim().charAt(0).toUpperCase() || '?';

  return (
    <span
      className={`${sizes[size]} grid shrink-0 place-items-center rounded-full bg-primary-100 font-bold text-primary-700 dark:bg-primary-700 dark:text-primary-100`}
      aria-label={name}
    >
      {initial}
    </span>
  );
}
