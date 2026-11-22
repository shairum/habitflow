import { useQuery } from '@tanstack/react-query';

import { getAchievements, getRecentAchievements } from '../services/achievements';

export function useAchievements() {
  return useQuery({
    queryKey: ['achievements'],
    queryFn: getAchievements,
  });
}

export function useRecentAchievements() {
  return useQuery({
    queryKey: ['achievements', 'recent'],
    queryFn: getRecentAchievements,
  });
}
