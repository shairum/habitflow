export type Habit = {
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
};

export type HabitListResponse = {
  items: Habit[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  today: string;
};

export type HabitFormPayload = {
  title: string;
  category: string;
  daysOfWeek: number[];
  reminderEnabled: boolean;
  reminderTime: string | null;
};
