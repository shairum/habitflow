import { api } from './api';
import type {
  Habit,
  HabitFormPayload,
  HabitListResponse,
  HabitLog,
  HabitNote,
} from '../types/habits';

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

export function getHabitLogs(id: number, from: string, to: string) {
  const params = new URLSearchParams({ from, to });
  return api.get<{ items: HabitLog[] }>(`/habits/${id}/logs?${params.toString()}`);
}

export function getHabitNotes(id: number) {
  return api.get<{ items: HabitNote[] }>(`/habits/${id}/notes`);
}

export function createHabitNote(id: number, text: string) {
  return api.post<{ note: HabitNote }>(`/habits/${id}/notes`, { text });
}

export function deleteHabitNote(id: number) {
  return api.delete<void>(`/notes/${id}`);
}
