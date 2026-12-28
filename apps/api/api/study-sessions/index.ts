import { createStudySessionSchema } from '@studyos/validation';
import { withAuth } from '../../src/middleware/index.js';
import { AppError, sendData } from '../../src/lib/http.js';
import { StudySession } from '../../src/models/index.js';

export default withAuth(async (req, res) => {
  if (req.method === 'GET') {
    const filter: Record<string, unknown> = { ownerId: req.userId };
    if (typeof req.query.type === 'string') filter.type = req.query.type;
    const sessions = await StudySession.find(filter).sort({ createdAt: -1 }).limit(100).lean();
    sendData(res, sessions);
    return;
  }

  if (req.method === 'POST') {
    const parsed = createStudySessionSchema.safeParse(req.body);
    if (!parsed.success) throw new AppError(400, 'VALIDATION_ERROR', 'Invalid session data', parsed.error.flatten());
    const session = await StudySession.create({
      ...parsed.data,
      scheduledStart: parsed.data.scheduledStart ? new Date(parsed.data.scheduledStart) : undefined,
      scheduledEnd: parsed.data.scheduledEnd ? new Date(parsed.data.scheduledEnd) : undefined,
      actualStart: parsed.data.actualStart ? new Date(parsed.data.actualStart) : undefined,
      actualEnd: parsed.data.actualEnd ? new Date(parsed.data.actualEnd) : undefined,
      ownerId: req.userId,
    });
    sendData(res, session, 201);
    return;
  }

  throw new AppError(405, 'METHOD_NOT_ALLOWED', 'Method not allowed');
});
