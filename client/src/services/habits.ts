import { api } from './api';
import type { Habit, HabitFormPayload, HabitListResponse } from '../types/habits';

export type HabitListQuery = {
  page: number;
  limit: number;
  search?: string;
  categories?: string[];
  status: 'active' | 'archived' | 'all';
  sort:
    'streak_desc' | 'streak_asc' | 'createdAt_desc' | 'createdAt_asc' | 'title_asc' | 'title_desc';
};

export function listHabits(query: HabitListQuery) {
  const params = new URLSearchParams({
    page: String(query.page),
    limit: String(query.limit),
    status: query.status,
    sort: query.sort,
  });

  if (query.search) {
    params.set('search', query.search);
  }
  if (query.categories?.length) {
    params.set('category', query.categories.join(','));
  }

  return api.get<HabitListResponse>(`/habits?${params.toString()}`);
}

export function getHabit(id: number) {
  return api.get<{ habit: Habit }>(`/habits/${id}`);
}

export function createHabit(payload: HabitFormPayload) {
  return api.post<{ habit: Habit }>('/habits', payload);
}

export function updateHabit(id: number, payload: HabitFormPayload) {
  return api.patch<{ habit: Habit }>(`/habits/${id}`, payload);
}

export function deleteHabit(id: number) {
  return api.delete<void>(`/habits/${id}`);
}

export function archiveHabit(id: number) {
  return api.post<{ habit: Habit }>(`/habits/${id}/archive`);
}

export function unarchiveHabit(id: number) {
  return api.post<{ habit: Habit }>(`/habits/${id}/unarchive`);
}
