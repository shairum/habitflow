import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import { env } from './lib/env';
import { errorHandler } from './middleware/error';
import { authRouter } from './routes/auth';
import { achievementsRouter } from './routes/achievements';
import { habitsRouter } from './routes/habits';
import { logsRouter } from './routes/logs';
import { notesRouter } from './routes/notes';
import { statsRouter } from './routes/stats';
import { telegramRouter } from './routes/telegram';
import { healthHandler } from './routes/health';
import { usersRouter } from './routes/users';

export const app = express();

app.use(
  cors({
    origin: env.CLIENT_ORIGIN,
    credentials: true,
  }),
);
app.use(express.json());
app.use(cookieParser());

app.get('/health', healthHandler);
app.get('/api/health', healthHandler);
app.use('/api/auth', authRouter);
app.use('/api/users', usersRouter);
app.use('/api/habits', habitsRouter);
app.use('/api/logs', logsRouter);
app.use('/api/notes', notesRouter);
app.use('/api/stats', statsRouter);
app.use('/api/achievements', achievementsRouter);
app.use('/telegram', telegramRouter);
app.use('/api/telegram', telegramRouter);

app.use((_request, response) => {
  response.status(404).json({
    error: {
      code: 'NOT_FOUND',
      message: 'Маршрут не найден',
    },
  });
});

app.use(errorHandler);
