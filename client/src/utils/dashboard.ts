import type { TFunction } from 'i18next';

const WEEKDAY_KEYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'] as const;

export function formatSchedule(days: number[], t: TFunction): string {
  if (days.length >= 7) {
    return t('common.everyDay');
  }

  return days.map((day) => t(`weekdays.${WEEKDAY_KEYS[day]}`)).join(', ');
}

export function formatWeekRange(from: string, to: string, locale: string): string {
  const fromDate = new Date(`${from}T12:00:00Z`);
  const toDate = new Date(`${to}T12:00:00Z`);
  const dayFormat = new Intl.DateTimeFormat(locale, { day: 'numeric', timeZone: 'UTC' });
  const fullFormat = new Intl.DateTimeFormat(locale, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });

  if (
    fromDate.getUTCMonth() === toDate.getUTCMonth() &&
    fromDate.getUTCFullYear() === toDate.getUTCFullYear()
  ) {
    return `${dayFormat.format(fromDate)} — ${fullFormat.format(toDate)}`;
  }

  return `${fullFormat.format(fromDate)} — ${fullFormat.format(toDate)}`;
}

export function formatWeekdayLabel(date: string, locale: string): string {
  return new Intl.DateTimeFormat(locale, {
    weekday: 'short',
    timeZone: 'UTC',
  }).format(new Date(`${date}T12:00:00Z`));
}
