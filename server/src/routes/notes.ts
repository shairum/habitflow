import { Router } from 'express';
import { parseOrThrow } from '../lib/errors';
import { authRequired } from '../middleware/auth';
import { idSchema } from '../schemas/habits';
import { deleteNote } from '../services/habits';

export const notesRouter = Router();
notesRouter.use(authRequired);

notesRouter.delete('/:id', async (request, response) => {
  const noteId = parseOrThrow(idSchema, request.params.id);
  await deleteNote(request.user!, noteId);
  response.status(204).end();
});
