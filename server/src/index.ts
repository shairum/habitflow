import { app } from './app';
import { env } from './lib/env';

app.listen(env.PORT, () => {
  console.log(`HabitFlow API: http://localhost:${env.PORT}`);
});
