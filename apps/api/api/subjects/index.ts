import { createSubjectSchema } from '@studyos/validation';
import { withAuth } from '../../src/middleware/index.js';
import { AppError, sendData } from '../../src/lib/http.js';
import { Subject } from '../../src/models/index.js';

export default withAuth(async (req, res) => {
  if (req.method === 'GET') {
    const subjects = await Subject.find({ ownerId: req.userId }).sort({ order: 1, createdAt: 1 }).lean();
    sendData(res, subjects);
    return;
  }

  if (req.method === 'POST') {
    const parsed = createSubjectSchema.safeParse(req.body);
    if (!parsed.success) throw new AppError(400, 'VALIDATION_ERROR', 'Invalid subject data', parsed.error.flatten());
    const count = await Subject.countDocuments({ ownerId: req.userId });
    const subject = await Subject.create({ ...parsed.data, ownerId: req.userId, order: count });
    sendData(res, subject, 201);
    return;
  }

  throw new AppError(405, 'METHOD_NOT_ALLOWED', 'Method not allowed');
});
