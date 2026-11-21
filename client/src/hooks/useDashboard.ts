import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { api } from '../services/api';
import type { ActivityResponse, DashboardKpi, TodayHabit, TodayResponse } from '../types/dashboard';

export const dashboardKeys = {
  kpi: ['dashboard', 'kpi'] as const,
  today: ['dashboard', 'today'] as const,
  activity: ['dashboard', 'activity'] as const,
};

export function useDashboardKpi() {
  return useQuery({
    queryKey: dashboardKeys.kpi,
    queryFn: () => api.get<DashboardKpi>('/stats/kpi'),
  });
}

export function useTodayHabits() {
  return useQuery({
    queryKey: dashboardKeys.today,
    queryFn: () => api.get<TodayResponse>('/logs/today'),
  });
}

export function useWeeklyActivity() {
  return useQuery({
    queryKey: dashboardKeys.activity,
    queryFn: () => api.get<ActivityResponse>('/stats/activity'),
  });
}

type ToggleVariables = {
  habit: TodayHabit;
  date: string;
  done: boolean;
};

type ToggleContext = {
  previous: TodayResponse | undefined;
};

export function useToggleTodayHabit() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ habit, date, done }: ToggleVariables): Promise<void> => {
      if (done) {
        await api.delete<void>(`/habits/${habit.id}/logs/${date}`);
        return;
      }

      await api.put<void>(`/habits/${habit.id}/logs/${date}`, {
        status: 'done',
      });
    },
    onMutate: async ({ habit, date, done }): Promise<ToggleContext> => {
      await queryClient.cancelQueries({ queryKey: dashboardKeys.today });
      const previous = queryClient.getQueryData<TodayResponse>(dashboardKeys.today);

      queryClient.setQueryData<TodayResponse>(dashboardKeys.today, (current) => {
        if (!current) {
          return current;
        }

        return {
          ...current,
          items: current.items.map((item) => {
            if (item.id !== habit.id) {
              return item;
            }

            const nextDone = !done;
            const weekDone = Math.max(0, item.weekProgress.done + (done ? -1 : 1));

            return {
              ...item,
              doneToday: nextDone,
              streak: Math.max(0, item.streak + (done ? -1 : 1)),
              totalDone: Math.max(0, item.totalDone + (done ? -1 : 1)),
              weekProgress: {
                ...item.weekProgress,
                done: weekDone,
                percent:
                  item.weekProgress.planned === 0
                    ? null
                    : Math.round((weekDone / item.weekProgress.planned) * 100),
              },
              log: nextDone
                ? {
                    id: item.log?.id ?? -1,
                    habitId: item.id,
                    date,
                    status: 'done',
                    completedAt: new Date().toISOString(),
                    createdAt: item.log?.createdAt ?? new Date().toISOString(),
                    updatedAt: new Date().toISOString(),
                  }
                : null,
            };
          }),
        };
      });

      return { previous };
    },
    onError: (_error, _variables, context: ToggleContext | undefined) => {
      if (context?.previous) {
        queryClient.setQueryData(dashboardKeys.today, context.previous);
      }
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: dashboardKeys.kpi });
      void queryClient.invalidateQueries({ queryKey: dashboardKeys.activity });
    },
  });
}
