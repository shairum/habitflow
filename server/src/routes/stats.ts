import { Router } from 'express';
import { parseOrThrow } from '../lib/errors';
import { authRequired } from '../middleware/auth';
import { statsQuerySchema, topHabitsQuerySchema } from '../schemas/stats';
import {
  getActivity,
  getCategories,
  getKpi,
  getOverview,
  getTimeline,
  getTopHabits,
} from '../services/stats';

export const statsRouter = Router();
statsRouter.use(authRequired);

statsRouter.get('/kpi', async (request, response) => {
  response.json(await getKpi(request.user!));
});

statsRouter.get('/activity', async (request, response) => {
  response.json(await getActivity(request.user!));
});

statsRouter.get('/overview', async (request, response) => {
  const query = parseOrThrow(statsQuerySchema, request.query);
  response.json(await getOverview(request.user!, query.period, query.date));
});

statsRouter.get('/timeline', async (request, response) => {
  const query = parseOrThrow(statsQuerySchema, request.query);
  response.json(await getTimeline(request.user!, query.period, query.date));
});

statsRouter.get('/categories', async (request, response) => {
  const query = parseOrThrow(statsQuerySchema, request.query);
  response.json(await getCategories(request.user!, query.period, query.date));
});

statsRouter.get('/top-habits', async (request, response) => {
  const query = parseOrThrow(topHabitsQuerySchema, request.query);
  response.json(await getTopHabits(request.user!, query.period, query.date, query.limit));
});
