import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import {
  archiveHabit,
  createHabit,
  deleteHabit,
  getHabit,
  getHabitLogs,
  getHabitNotes,
  createHabitNote,
  deleteHabitNote,
  listHabits,
  unarchiveHabit,
  updateHabit,
  type HabitListQuery,
} from '../services/habits';
import type { HabitFormPayload } from '../types/habits';

const invalidateHabitData = async (queryClient: ReturnType<typeof useQueryClient>) => {
  await Promise.all([
    queryClient.invalidateQueries({ queryKey: ['habits'] }),
    queryClient.invalidateQueries({ queryKey: ['dashboard'] }),
    queryClient.invalidateQueries({ queryKey: ['stats'] }),
  ]);
};

export function useHabits(query: HabitListQuery) {
  return useQuery({
    queryKey: ['habits', 'list', query],
    queryFn: () => listHabits(query),
    placeholderData: (previous) => previous,
  });
}

export function useHabit(id: number | undefined) {
  return useQuery({
    queryKey: ['habits', 'detail', id],
    queryFn: () => getHabit(id!),
    enabled: id !== undefined,
  });
}

export function useCreateHabit() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: HabitFormPayload) => createHabit(payload),
    onSuccess: () => invalidateHabitData(queryClient),
  });
}

export function useUpdateHabit(id: number) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: HabitFormPayload) => updateHabit(id, payload),
    onSuccess: () => invalidateHabitData(queryClient),
  });
}

export function useDeleteHabit() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => deleteHabit(id),
    onSuccess: () => invalidateHabitData(queryClient),
  });
}

export function useArchiveHabit() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, archived }: { id: number; archived: boolean }) =>
      archived ? archiveHabit(id) : unarchiveHabit(id),
    onSuccess: () => invalidateHabitData(queryClient),
  });
}

export function useHabitLogs(id: number | undefined, from: string, to: string) {
  return useQuery({
    queryKey: ['habits', 'logs', id, from, to],
    queryFn: () => getHabitLogs(id!, from, to),
    enabled: id !== undefined,
  });
}

export function useHabitNotes(id: number | undefined) {
  return useQuery({
    queryKey: ['habits', 'notes', id],
    queryFn: () => getHabitNotes(id!),
    enabled: id !== undefined,
  });
}

export function useCreateHabitNote(id: number | undefined) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (text: string) => createHabitNote(id!, text),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['habits', 'notes', id] }),
  });
}

export function useDeleteHabitNote(id: number | undefined) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (noteId: number) => deleteHabitNote(noteId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['habits', 'notes', id] }),
  });
}
