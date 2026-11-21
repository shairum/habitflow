import type { StatsPeriod } from '../types/stats';
import {
  addDays,
  formatDate,
  formatMonthLabel,
  parseDate,
  shiftMonth,
  startOfWeek,
} from './calendar';
import { formatWeekRange, formatWeekdayLabel } from './dashboard';

export function shiftPeriodDate(date: string, period: StatsPeriod, amount: number): string {
  if (period === 'week') {
    return addDays(date, amount * 7);
  }

  const { year, month } = parseDate(date);
  if (period === 'month') {
    const shifted = shiftMonth({ year, month }, amount);
    return formatDate(shifted.year, shifted.month, 1);
  }

  return formatDate(year + amount, month, 1);
}

export function formatStatsRange(
  period: StatsPeriod,
  from: string,
  to: string,
  locale: string,
): string {
  if (period === 'week') {
    return formatWeekRange(from, to, locale);
  }

  const { year, month } = parseDate(from);

  if (period === 'month') {
    return formatMonthLabel({ year, month }, locale);
  }

  return new Intl.DateTimeFormat(locale, { year: 'numeric', timeZone: 'UTC' }).format(
    new Date(Date.UTC(year, 0, 1, 12)),
  );
}

export function formatStatsPeriodLabel(period: StatsPeriod, date: string, locale: string): string {
  const { year, month } = parseDate(date);

  if (period === 'week') {
    const from = startOfWeek(date);
    return formatWeekRange(from, addDays(from, 6), locale);
  }

  if (period === 'month') {
    return formatMonthLabel({ year, month }, locale);
  }

  return String(year);
}

export function formatTimelineLabel(period: StatsPeriod, from: string, locale: string): string {
  if (period === 'week') {
    return formatWeekdayLabel(from, locale);
  }

  if (period === 'month') {
    return String(Number(from.slice(8)));
  }

  const { year, month } = parseDate(from);
  return new Intl.DateTimeFormat(locale, {
    month: 'short',
    timeZone: 'UTC',
  }).format(new Date(Date.UTC(year, month - 1, 1, 12)));
}
