import { addDays, eachDate, startOfWeek, weekdayIndex } from './dates';

export type StatsPeriod = 'week' | 'month' | 'year';

export type DateRange = {
  from: string;
  to: string;
};

export type Subperiod = DateRange & {
  label: string;
};

export const WEEKDAY_LABELS = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
export const MONTH_LABELS = [
  'Янв',
  'Фев',
  'Мар',
  'Апр',
  'Май',
  'Июн',
  'Июл',
  'Авг',
  'Сен',
  'Окт',
  'Ноя',
  'Дек',
];

function parts(date: string) {
  const [year, month, day] = date.split('-').map(Number);
  return { year, month, day };
}

function formatDate(year: number, month: number, day: number): string {
  return [
    String(year).padStart(4, '0'),
    String(month).padStart(2, '0'),
    String(day).padStart(2, '0'),
  ].join('-');
}

function lastDayOfMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

export function getPeriodRange(period: StatsPeriod, date: string): DateRange {
  const { year, month } = parts(date);

  switch (period) {
    case 'week': {
      const from = startOfWeek(date);
      return { from, to: addDays(from, 6) };
    }
    case 'month':
      return {
        from: formatDate(year, month, 1),
        to: formatDate(year, month, lastDayOfMonth(year, month)),
      };
    case 'year':
      return {
        from: formatDate(year, 1, 1),
        to: formatDate(year, 12, 31),
      };
  }
}

export function getPreviousPeriodRange(period: StatsPeriod, date: string): DateRange {
  const { year, month } = parts(date);

  switch (period) {
    case 'week': {
      const current = getPeriodRange(period, date);
      return { from: addDays(current.from, -7), to: addDays(current.to, -7) };
    }
    case 'month': {
      const previousMonth = month === 1 ? 12 : month - 1;
      const previousYear = month === 1 ? year - 1 : year;
      return {
        from: formatDate(previousYear, previousMonth, 1),
        to: formatDate(previousYear, previousMonth, lastDayOfMonth(previousYear, previousMonth)),
      };
    }
    case 'year':
      return {
        from: formatDate(year - 1, 1, 1),
        to: formatDate(year - 1, 12, 31),
      };
  }
}

export function getSubperiods(period: StatsPeriod, date: string): Subperiod[] {
  const range = getPeriodRange(period, date);

  if (period === 'week') {
    return eachDate(range.from, range.to).map((day) => ({
      from: day,
      to: day,
      label: WEEKDAY_LABELS[weekdayIndex(day)],
    }));
  }

  if (period === 'month') {
    return eachDate(range.from, range.to).map((day) => ({
      from: day,
      to: day,
      label: String(Number(day.slice(8))),
    }));
  }

  const { year } = parts(date);

  return MONTH_LABELS.map((label, index) => {
    const month = index + 1;
    return {
      from: formatDate(year, month, 1),
      to: formatDate(year, month, lastDayOfMonth(year, month)),
      label,
    };
  });
}

export function capRangeToDate(range: DateRange, date: string): DateRange {
  return {
    from: range.from,
    to: range.to < date ? range.to : date,
  };
}

export function isRangeEmpty(range: DateRange): boolean {
  return range.from > range.to;
}

export function getPeriodLabel(period: StatsPeriod): string {
  switch (period) {
    case 'week':
      return 'Неделя';
    case 'month':
      return 'Месяц';
    case 'year':
      return 'Год';
  }
}
