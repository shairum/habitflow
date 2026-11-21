export type DashboardKpi = {
  today: string;
  totalHabits: number;
  archivedHabits: number;
  activeHabits: number;
  doneToday: number;
  remainingToday: number;
  todayProgress: {
    done: number;
    planned: number;
    percent: number | null;
  };
  weekProgress: {
    from: string;
    to: string;
    done: number;
    planned: number;
    percent: number | null;
  };
  weekDynamics: number | null;
};

export type TodayLog = {
  id: number;
  habitId: number;
  date: string;
  status: string;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type TodayHabit = {
  id: number;
  title: string;
  category: string;
  daysOfWeek: number[];
  reminderEnabled: boolean;
  reminderTime: string | null;
  isArchived: boolean;
  archivedAt: string | null;
  createdAt: string;
  updatedAt: string;
  streak: number;
  bestStreak: number;
  doneToday: boolean;
  weekProgress: {
    done: number;
    planned: number;
    percent: number | null;
  };
  totalDone: number;
  log: TodayLog | null;
};

export type TodayResponse = {
  date: string;
  items: TodayHabit[];
};

export type ActivityPoint = {
  date: string;
  label: string;
  done: number;
  planned: number;
  percent: number | null;
};

export type ActivityResponse = {
  from: string;
  to: string;
  average: number | null;
  points: ActivityPoint[];
};
