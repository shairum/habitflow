import { api } from './api';
import type { AchievementState } from '../types/achievements';

export function getAchievements() {
  return api.get<AchievementState[]>('/achievements');
}

export function getRecentAchievements() {
  return api.get<AchievementState[]>('/achievements/recent');
}
