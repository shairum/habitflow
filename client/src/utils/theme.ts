import type { ThemeMode } from '../store/theme';

const mediaQuery = () => window.matchMedia('(prefers-color-scheme: dark)');

export function resolveTheme(theme: ThemeMode): 'light' | 'dark' {
  if (theme === 'system') {
    return mediaQuery().matches ? 'dark' : 'light';
  }

  return theme;
}

export function applyTheme(theme: ThemeMode) {
  const resolved = resolveTheme(theme);
  const root = document.documentElement;

  root.classList.toggle('dark', resolved === 'dark');
  root.dataset.theme = resolved;
}
