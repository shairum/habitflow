import { useQuery } from '@tanstack/react-query';

import {
  getStatsCategories,
  getStatsOverview,
  getStatsTimeline,
  getStatsTopHabits,
} from '../services/stats';
import type { StatsPeriod } from '../types/stats';

export function useStatsOverview(period: StatsPeriod, date: string) {
  return useQuery({
    queryKey: ['stats', 'overview', period, date],
    queryFn: () => getStatsOverview(period, date),
  });
}

export function useStatsTimeline(period: StatsPeriod, date: string) {
  return useQuery({
    queryKey: ['stats', 'timeline', period, date],
    queryFn: () => getStatsTimeline(period, date),
  });
}

export function useStatsCategories(period: StatsPeriod, date: string) {
  return useQuery({
    queryKey: ['stats', 'categories', period, date],
    queryFn: () => getStatsCategories(period, date),
  });
}

export function useStatsTopHabits(period: StatsPeriod, date: string) {
  return useQuery({
    queryKey: ['stats', 'top-habits', period, date],
    queryFn: () => getStatsTopHabits(period, date),
  });
}
