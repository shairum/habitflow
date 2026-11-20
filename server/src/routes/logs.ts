import { Router } from 'express';
import { authRequired } from '../middleware/auth';
import { getTodayHabits } from '../services/habits';

export const logsRouter = Router();
logsRouter.use(authRequired);

logsRouter.get('/today', async (request, response) => {
  const result = await getTodayHabits(request.user!);
  response.json(result);
});
