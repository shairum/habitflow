export type CalendarMonth = {
  year: number;
  month: number;
};

const WEEKDAY_KEYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'] as const;

export function pad(value: number, size = 2): string {
  return String(value).padStart(size, '0');
}

export function dateInTimeZone(value: Date | string, timeZone: string): string {
  const date = typeof value === 'string' ? new Date(value) : value;
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((item) => item.type === type)?.value ?? '';
  return `${part('year')}-${part('month')}-${part('day')}`;
}

export function todayInTimeZone(timeZone: string, now = new Date()): string {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now);
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((item) => item.type === type)?.value ?? '';

  return `${part('year')}-${part('month')}-${part('day')}`;
}

export function parseDate(date: string) {
  const [year, month, day] = date.split('-').map(Number);
  return { year, month, day };
}

export function formatDate(year: number, month: number, day: number): string {
  return `${pad(year, 4)}-${pad(month)}-${pad(day)}`;
}

export function addDays(date: string, amount: number): string {
  const { year, month, day } = parseDate(date);
  const value = new Date(Date.UTC(year, month - 1, day + amount));
  return formatDate(value.getUTCFullYear(), value.getUTCMonth() + 1, value.getUTCDate());
}

export function eachDate(from: string, to: string): string[] {
  const dates: string[] = [];
  let current = from;
  while (current <= to) {
    dates.push(current);
    current = addDays(current, 1);
  }
  return dates;
}

export function weekdayIndex(date: string): number {
  const { year, month, day } = parseDate(date);
  return (new Date(Date.UTC(year, month - 1, day)).getUTCDay() + 6) % 7;
}

export function startOfWeek(date: string): string {
  return addDays(date, -weekdayIndex(date));
}

export function monthRange(month: CalendarMonth) {
  const lastDay = new Date(Date.UTC(month.year, month.month, 0)).getUTCDate();
  return {
    from: formatDate(month.year, month.month, 1),
    to: formatDate(month.year, month.month, lastDay),
    lastDay,
  };
}

export function shiftMonth(month: CalendarMonth, amount: number): CalendarMonth {
  const value = new Date(Date.UTC(month.year, month.month - 1 + amount, 1));
  return { year: value.getUTCFullYear(), month: value.getUTCMonth() + 1 };
}

export function calendarCells(month: CalendarMonth) {
  const range = monthRange(month);
  const first = startOfWeek(range.from);
  return Array.from({ length: 42 }, (_, index) => {
    const date = addDays(first, index);
    return {
      date,
      day: Number(date.slice(8)),
      inMonth: date >= range.from && date <= range.to,
    };
  });
}

export function weekdayKey(index: number): string {
  return WEEKDAY_KEYS[index];
}

export function formatMonthLabel(month: CalendarMonth, locale: string): string {
  return new Intl.DateTimeFormat(locale, {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(Date.UTC(month.year, month.month - 1, 1, 12)));
}

export function formatFullDate(date: string, locale: string): string {
  const { year, month, day } = parseDate(date);
  return new Intl.DateTimeFormat(locale, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(Date.UTC(year, month - 1, day, 12)));
}
