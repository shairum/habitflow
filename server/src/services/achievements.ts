import { prisma } from '../db/prisma';
import { AppError } from '../lib/errors';
import {
  ACHIEVEMENTS,
  buildAchievementContext,
  type AchievementProgress,
  type AchievementUser,
} from '../lib/achievements';

type UserContext = {
  id: number;
};

export type AchievementState = {
  id: string;
  unlocked: boolean;
  unlockedAt?: Date;
  progress?: AchievementProgress;
};

export async function getAchievements(user: UserContext): Promise<AchievementState[]> {
  const fullUser = await prisma.user.findUnique({
    where: { id: user.id },
    include: {
      habits: {
        include: {
          logs: true,
          notes: true,
        },
      },
    },
  });

  if (!fullUser) {
    throw new AppError(404, 'NOT_FOUND', 'Пользователь не найден');
  }

  const existing = await prisma.userAchievement.findMany({
    where: { userId: user.id },
  });
  const unlocked = new Map(existing.map((item) => [item.achievementId, item]));
  const context = buildAchievementContext(fullUser as AchievementUser);

  await Promise.all(
    ACHIEVEMENTS.filter(
      (definition) => definition.check(context) && !unlocked.has(definition.id),
    ).map(async (definition) => {
      const item = await prisma.userAchievement.upsert({
        where: {
          userId_achievementId: {
            userId: user.id,
            achievementId: definition.id,
          },
        },
        update: {},
        create: {
          userId: user.id,
          achievementId: definition.id,
        },
      });
      unlocked.set(definition.id, item);
    }),
  );

  return ACHIEVEMENTS.map((definition) => {
    const item = unlocked.get(definition.id);

    if (item) {
      return {
        id: definition.id,
        unlocked: true,
        unlockedAt: item.unlockedAt,
      };
    }

    return {
      id: definition.id,
      unlocked: false,
      progress: definition.progress(context),
    };
  });
}

export async function getRecentAchievements(user: UserContext): Promise<AchievementState[]> {
  const items = await getAchievements(user);
  const unlocked = items
    .filter((item) => item.unlocked)
    .sort((left, right) => (right.unlockedAt?.getTime() ?? 0) - (left.unlockedAt?.getTime() ?? 0));
  const locked = items.filter((item) => !item.unlocked);

  return [...unlocked, ...locked].slice(0, 4);
}
