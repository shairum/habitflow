import { Router } from 'express';
import { parseOrThrow } from '../lib/errors';
import { toPublicNote } from '../lib/habit-serializers';
import { authRequired } from '../middleware/auth';
import {
  createHabitSchema,
  createNoteSchema,
  dateStringSchema,
  idSchema,
  listHabitsQuerySchema,
  logRangeQuerySchema,
  updateHabitSchema,
  upsertLogSchema,
} from '../schemas/habits';
import {
  archiveHabit,
  createHabit,
  createNote,
  deleteHabit,
  deleteLog,
  getHabit,
  listHabits,
  listLogs,
  listNotes,
  updateHabit,
  upsertLog,
} from '../services/habits';

export const habitsRouter = Router();
habitsRouter.use(authRequired);

habitsRouter.get('/', async (request, response) => {
  const query = parseOrThrow(listHabitsQuerySchema, request.query);
  const result = await listHabits(request.user!, query);
  response.json(result);
});

habitsRouter.post('/', async (request, response) => {
  const input = parseOrThrow(createHabitSchema, request.body);
  const habit = await createHabit(request.user!, input);
  response.status(201).json({ habit });
});

habitsRouter.get('/:id', async (request, response) => {
  const habitId = parseOrThrow(idSchema, request.params.id);
  const habit = await getHabit(request.user!, habitId);
  response.json({ habit });
});

habitsRouter.patch('/:id', async (request, response) => {
  const habitId = parseOrThrow(idSchema, request.params.id);
  const input = parseOrThrow(updateHabitSchema, request.body);
  const habit = await updateHabit(request.user!, habitId, input);
  response.json({ habit });
});

habitsRouter.delete('/:id', async (request, response) => {
  const habitId = parseOrThrow(idSchema, request.params.id);
  await deleteHabit(request.user!, habitId);
  response.status(204).end();
});

habitsRouter.post('/:id/archive', async (request, response) => {
  const habitId = parseOrThrow(idSchema, request.params.id);
  const habit = await archiveHabit(request.user!, habitId, true);
  response.json({ habit });
});

habitsRouter.post('/:id/unarchive', async (request, response) => {
  const habitId = parseOrThrow(idSchema, request.params.id);
  const habit = await archiveHabit(request.user!, habitId, false);
  response.json({ habit });
});

habitsRouter.get('/:id/logs', async (request, response) => {
  const habitId = parseOrThrow(idSchema, request.params.id);
  const query = parseOrThrow(logRangeQuerySchema, request.query);
  const items = await listLogs(request.user!, habitId, query);
  response.json({ items });
});

habitsRouter.put('/:id/logs/:date', async (request, response) => {
  const habitId = parseOrThrow(idSchema, request.params.id);
  const date = parseOrThrow(dateStringSchema, request.params.date);
  const input = parseOrThrow(upsertLogSchema, request.body);
  const log = await upsertLog(request.user!, habitId, date, input);
  response.json({ log });
});

habitsRouter.delete('/:id/logs/:date', async (request, response) => {
  const habitId = parseOrThrow(idSchema, request.params.id);
  const date = parseOrThrow(dateStringSchema, request.params.date);
  await deleteLog(request.user!, habitId, date);
  response.status(204).end();
});

habitsRouter.get('/:id/notes', async (request, response) => {
  const habitId = parseOrThrow(idSchema, request.params.id);
  const notes = await listNotes(request.user!, habitId);
  response.json({ items: notes.map(toPublicNote) });
});

habitsRouter.post('/:id/notes', async (request, response) => {
  const habitId = parseOrThrow(idSchema, request.params.id);
  const input = parseOrThrow(createNoteSchema, request.body);
  const note = await createNote(request.user!, habitId, input.text);
  response.status(201).json({ note: toPublicNote(note) });
});
