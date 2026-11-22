export type AchievementRarity = 'common' | 'rare' | 'epic';

export type AchievementMeta = {
  id: string;
  rarity: AchievementRarity;
  ru: { title: string; description: string };
  en: { title: string; description: string };
};

export const ACHIEVEMENTS: AchievementMeta[] = [
  {
    id: 'first_habit',
    rarity: 'common',
    ru: { title: 'Первая привычка', description: 'Создайте свою первую привычку' },
    en: { title: 'First habit', description: 'Create your first habit' },
  },
  {
    id: 'first_check',
    rarity: 'common',
    ru: { title: 'Первый шаг', description: 'Отметьте выполнение привычки впервые' },
    en: { title: 'First step', description: 'Mark a habit as done for the first time' },
  },
  {
    id: 'first_note',
    rarity: 'common',
    ru: { title: 'Первая заметка', description: 'Добавьте первую заметку к привычке' },
    en: { title: 'First note', description: 'Add your first habit note' },
  },
  {
    id: 'first_week',
    rarity: 'common',
    ru: { title: 'Первая неделя', description: 'Пользуйтесь HabitFlow неделю' },
    en: { title: 'First week', description: 'Use HabitFlow for a week' },
  },
  {
    id: 'streak_3',
    rarity: 'common',
    ru: { title: 'Три дня подряд', description: 'Стрик 3 дня у любой привычки' },
    en: { title: 'Three in a row', description: 'Reach a 3-day streak on any habit' },
  },
  {
    id: 'streak_7',
    rarity: 'common',
    ru: { title: 'Неделя силы', description: 'Стрик 7 дней у любой привычки' },
    en: { title: 'Week of strength', description: 'Reach a 7-day streak on any habit' },
  },
  {
    id: 'streak_14',
    rarity: 'rare',
    ru: { title: 'Две недели', description: 'Стрик 14 дней у любой привычки' },
    en: { title: 'Two weeks', description: 'Reach a 14-day streak on any habit' },
  },
  {
    id: 'streak_30',
    rarity: 'rare',
    ru: { title: 'Месяц дисциплины', description: 'Стрик 30 дней у любой привычки' },
    en: { title: 'Month of discipline', description: 'Reach a 30-day streak on any habit' },
  },
  {
    id: 'streak_60',
    rarity: 'epic',
    ru: { title: 'Два месяца', description: 'Стрик 60 дней у любой привычки' },
    en: { title: 'Two months', description: 'Reach a 60-day streak on any habit' },
  },
  {
    id: 'streak_100',
    rarity: 'epic',
    ru: { title: 'Сотня', description: 'Стрик 100 дней у любой привычки' },
    en: { title: 'Hundred', description: 'Reach a 100-day streak on any habit' },
  },
  {
    id: 'streak_365',
    rarity: 'epic',
    ru: { title: 'Год с HabitFlow', description: 'Стрик 365 дней у любой привычки' },
    en: { title: 'A year with HabitFlow', description: 'Reach a 365-day streak on any habit' },
  },
  {
    id: 'all_streaks_7',
    rarity: 'rare',
    ru: {
      title: 'Слаженная команда',
      description: 'У всех активных привычек стрик не меньше 7 дней',
    },
    en: { title: 'Teamwork', description: 'All active habits have a streak of at least 7 days' },
  },
  {
    id: 'done_10',
    rarity: 'common',
    ru: { title: 'Десятка', description: '10 выполнений всего' },
    en: { title: 'Ten', description: 'Complete 10 check-ins' },
  },
  {
    id: 'done_50',
    rarity: 'common',
    ru: { title: 'Полсотни', description: '50 выполнений всего' },
    en: { title: 'Fifty', description: 'Complete 50 check-ins' },
  },
  {
    id: 'done_100',
    rarity: 'rare',
    ru: { title: 'Сотня выполнений', description: '100 выполнений всего' },
    en: { title: 'One hundred check-ins', description: 'Complete 100 check-ins' },
  },
  {
    id: 'done_500',
    rarity: 'epic',
    ru: { title: 'Пятьсот', description: '500 выполнений всего' },
    en: { title: 'Five hundred', description: 'Complete 500 check-ins' },
  },
  {
    id: 'done_1000',
    rarity: 'epic',
    ru: { title: 'Тысяча', description: '1000 выполнений всего' },
    en: { title: 'One thousand', description: 'Complete 1000 check-ins' },
  },
  {
    id: 'perfect_day',
    rarity: 'rare',
    ru: { title: 'Идеальный день', description: 'Все запланированные привычки выполнены за день' },
    en: { title: 'Perfect day', description: 'Complete every scheduled habit for a day' },
  },
  {
    id: 'perfect_week',
    rarity: 'epic',
    ru: {
      title: 'Идеальная неделя',
      description: 'Все запланированные привычки выполнены за неделю',
    },
    en: { title: 'Perfect week', description: 'Complete every scheduled habit for a week' },
  },
  {
    id: 'habits_3',
    rarity: 'common',
    ru: { title: 'Три привычки', description: 'Заведите 3 привычки' },
    en: { title: 'Three habits', description: 'Create 3 habits' },
  },
  {
    id: 'habits_5',
    rarity: 'common',
    ru: { title: 'Пятёрка', description: 'Заведите 5 привычек' },
    en: { title: 'Five habits', description: 'Create 5 habits' },
  },
  {
    id: 'habits_10',
    rarity: 'rare',
    ru: { title: 'Десятка привычек', description: 'Заведите 10 привычек' },
    en: { title: 'Ten habits', description: 'Create 10 habits' },
  },
  {
    id: 'habits_20',
    rarity: 'epic',
    ru: { title: 'Коллекционер', description: 'Заведите 20 привычек' },
    en: { title: 'Collector', description: 'Create 20 habits' },
  },
  {
    id: 'category_master',
    rarity: 'rare',
    ru: { title: 'Мастер категории', description: '5 выполненных привычек в одной категории' },
    en: { title: 'Category master', description: 'Complete 5 habits in one category' },
  },
  {
    id: 'notes_10',
    rarity: 'common',
    ru: { title: 'Дневник', description: '10 заметок' },
    en: { title: 'Journal', description: 'Write 10 notes' },
  },
  {
    id: 'notes_50',
    rarity: 'rare',
    ru: { title: 'Летописец', description: '50 заметок' },
    en: { title: 'Chronicler', description: 'Write 50 notes' },
  },
  {
    id: 'notes_100',
    rarity: 'epic',
    ru: { title: 'Хронист', description: '100 заметок' },
    en: { title: 'Archivist', description: 'Write 100 notes' },
  },
  {
    id: 'note_week',
    rarity: 'rare',
    ru: { title: 'Неделя рефлексии', description: 'Заметки 7 дней подряд' },
    en: { title: 'Week of reflection', description: 'Write notes 7 days in a row' },
  },
  {
    id: 'month_1',
    rarity: 'common',
    ru: { title: 'Первый месяц', description: 'Месяц с HabitFlow' },
    en: { title: 'First month', description: 'Spend a month with HabitFlow' },
  },
  {
    id: 'month_3',
    rarity: 'rare',
    ru: { title: 'Три месяца', description: '3 месяца с HabitFlow' },
    en: { title: 'Three months', description: 'Spend 3 months with HabitFlow' },
  },
  {
    id: 'month_6',
    rarity: 'rare',
    ru: { title: 'Полгода', description: '6 месяцев с HabitFlow' },
    en: { title: 'Half a year', description: 'Spend 6 months with HabitFlow' },
  },
  {
    id: 'year_1',
    rarity: 'epic',
    ru: { title: 'Год с HabitFlow', description: 'Год с HabitFlow' },
    en: { title: 'A year with HabitFlow', description: 'Spend a year with HabitFlow' },
  },
  {
    id: 'early_bird',
    rarity: 'rare',
    ru: { title: 'Ранняя пташка', description: '10 выполнений до 09:00' },
    en: { title: 'Early bird', description: 'Complete 10 check-ins before 09:00' },
  },
  {
    id: 'night_owl',
    rarity: 'rare',
    ru: { title: 'Ночной страж', description: '10 выполнений после 22:00' },
    en: { title: 'Night owl', description: 'Complete 10 check-ins after 22:00' },
  },
  {
    id: 'tg_connected',
    rarity: 'common',
    ru: { title: 'На связи', description: 'Подключите Telegram-бота' },
    en: { title: 'Connected', description: 'Connect the Telegram bot' },
  },
  {
    id: 'reminder_set',
    rarity: 'common',
    ru: {
      title: 'В нужное время',
      description: 'Настройте напоминание хотя бы для одной привычки',
    },
    en: { title: 'Right on time', description: 'Set a reminder for at least one habit' },
  },
  {
    id: 'archive_clean',
    rarity: 'common',
    ru: { title: 'Чистота', description: 'Архивируйте 5 привычек' },
    en: { title: 'Tidy', description: 'Archive 5 habits' },
  },
];

export function getAchievementMeta(id: string): AchievementMeta | undefined {
  return ACHIEVEMENTS.find((item) => item.id === id);
}

export const RARITY_CLASSES: Record<AchievementRarity, string> = {
  common: 'bg-success-100 text-success-700 dark:bg-success-700/20 dark:text-success-100',
  rare: 'bg-primary-100 text-primary-700 dark:bg-primary-700/30 dark:text-primary-100',
  epic: 'bg-warning-100 text-warning-700 dark:bg-warning-700/20 dark:text-warning-100',
};
