export type AchievementProgress = {
  current: number;
  target: number;
};

export type AchievementState = {
  id: string;
  unlocked: boolean;
  unlockedAt?: string;
  progress?: AchievementProgress;
};
