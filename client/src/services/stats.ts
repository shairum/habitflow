import { api } from './api';
import type {
  StatsCategories,
  StatsOverview,
  StatsPeriod,
  StatsTimeline,
  StatsTopHabits,
} from '../types/stats';

function query(period: StatsPeriod, date: string, extra?: Record<string, string>) {
  const params = new URLSearchParams({ period, date, ...extra });
  return params.toString();
}

export function getStatsOverview(period: StatsPeriod, date: string) {
  return api.get<StatsOverview>(`/stats/overview?${query(period, date)}`);
}

export function getStatsTimeline(period: StatsPeriod, date: string) {
  return api.get<StatsTimeline>(`/stats/timeline?${query(period, date)}`);
}

export function getStatsCategories(period: StatsPeriod, date: string) {
  return api.get<StatsCategories>(`/stats/categories?${query(period, date)}`);
}

export function getStatsTopHabits(period: StatsPeriod, date: string) {
  return api.get<StatsTopHabits>(`/stats/top-habits?${query(period, date, { limit: '5' })}`);
}
