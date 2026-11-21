import type { Icon } from '@phosphor-icons/react';
import {
  Barbell,
  BookOpen,
  DotsThree,
  FlowerLotus,
  Heart,
  Leaf,
  Moon,
} from '@phosphor-icons/react';

export const CATEGORY_META: Record<string, { icon: Icon; badgeClass: string }> = {
  health: {
    icon: Heart,
    badgeClass: 'bg-danger-100 text-danger-700 dark:bg-danger-700/20 dark:text-danger-100',
  },
  sport: {
    icon: Barbell,
    badgeClass: 'bg-warning-100 text-warning-700 dark:bg-warning-700/20 dark:text-warning-100',
  },
  learning: {
    icon: BookOpen,
    badgeClass: 'bg-primary-50 text-primary-700 dark:bg-primary-700/30 dark:text-primary-100',
  },
  mindfulness: {
    icon: FlowerLotus,
    badgeClass: 'bg-success-100 text-success-700 dark:bg-success-700/30 dark:text-success-100',
  },
  nutrition: {
    icon: Leaf,
    badgeClass: 'bg-danger-100 text-danger-700 dark:bg-danger-700/20 dark:text-danger-100',
  },
  sleep: {
    icon: Moon,
    badgeClass: 'bg-neutral-100 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-200',
  },
  other: {
    icon: DotsThree,
    badgeClass: 'bg-neutral-100 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300',
  },
};
