import { createNoteSchema } from '@studyos/validation';
import { withAuth } from '../../src/middleware/index.js';
import { AppError, sendData } from '../../src/lib/http.js';
import { Note } from '../../src/models/index.js';

export default withAuth(async (req, res) => {
  if (req.method === 'GET') {
    const filter: Record<string, unknown> = { ownerId: req.userId };
    if (typeof req.query.subjectId === 'string') filter.subjectId = req.query.subjectId;
    if (typeof req.query.folder === 'string') filter.folder = req.query.folder;
    if (req.query.bookmarked === 'true') filter.bookmarked = true;
    const notes = await Note.find(filter).sort({ updatedAt: -1 }).lean();
    sendData(res, notes);
    return;
  }

  if (req.method === 'POST') {
    const parsed = createNoteSchema.safeParse(req.body);
    if (!parsed.success) throw new AppError(400, 'VALIDATION_ERROR', 'Invalid note data', parsed.error.flatten());
    const note = await Note.create({ ...parsed.data, ownerId: req.userId });
    sendData(res, note, 201);
    return;
  }

  throw new AppError(405, 'METHOD_NOT_ALLOWED', 'Method not allowed');
});
