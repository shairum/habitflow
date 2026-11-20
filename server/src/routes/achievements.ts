import { Router } from 'express';
import { authRequired } from '../middleware/auth';
import { getAchievements, getRecentAchievements } from '../services/achievements';

export const achievementsRouter = Router();
achievementsRouter.use(authRequired);

achievementsRouter.get('/', async (request, response) => {
  response.json(await getAchievements(request.user!));
});

achievementsRouter.get('/recent', async (request, response) => {
  response.json(await getRecentAchievements(request.user!));
});
