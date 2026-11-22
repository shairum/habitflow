import { app } from './app';
import { env } from './lib/env';
import { startReminderScheduler } from './services/reminders';

app.listen(env.PORT, () => {
  console.log(`HabitFlow API: http://localhost:${env.PORT}`);
  startReminderScheduler();
});
