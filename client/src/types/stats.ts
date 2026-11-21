export type StatsPeriod = 'week' | 'month' | 'year';

export type StatsOverview = {
  period: StatsPeriod;
  date: string;
  from: string;
  to: string;
  effectiveTo: string;
  done: number;
  planned: number;
  percent: number | null;
  dynamics: number | null;
  previous: {
    from: string;
    to: string;
    done: number;
    planned: number;
    percent: number | null;
  };
};

export type TimelinePoint = {
  label: string;
  from: string;
  to: string;
  effectiveTo: string;
  done: number;
  planned: number;
  percent: number | null;
};

export type StatsTimeline = {
  period: StatsPeriod;
  date: string;
  from: string;
  to: string;
  effectiveTo: string;
  average: number | null;
  points: TimelinePoint[];
};

export type CategoryStat = {
  category: string;
  planned: number;
  done: number;
  percent: number;
  progress: number | null;
};

export type StatsCategories = {
  period: StatsPeriod;
  date: string;
  from: string;
  to: string;
  effectiveTo: string;
  totalDone: number;
  planned: number;
  items: CategoryStat[];
};

export type TopHabit = {
  id: number;
  title: string;
  category: string;
  done: number;
  planned: number;
  percent: number | null;
};

export type StatsTopHabits = {
  period: StatsPeriod;
  date: string;
  from: string;
  to: string;
  effectiveTo: string;
  items: TopHabit[];
};
