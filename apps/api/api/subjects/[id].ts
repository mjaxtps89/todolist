import { objectIdSchema, updateSubjectSchema } from '@studyos/validation';
import { withAuth } from '../../src/middleware/index.js';
import { AppError, sendData } from '../../src/lib/http.js';
import { Subject } from '../../src/models/index.js';

export default withAuth(async (req, res) => {
  const id = objectIdSchema.safeParse(req.query.id);
  if (!id.success) throw new AppError(400, 'INVALID_ID', 'Invalid subject ID');

  if (req.method === 'GET') {
    const doc = await Subject.findOne({ _id: id.data, ownerId: req.userId }).lean();
    if (!doc) throw new AppError(404, 'NOT_FOUND', 'Subject not found');
    sendData(res, doc);
    return;
  }

  if (req.method === 'PATCH') {
    const parsed = updateSubjectSchema.safeParse(req.body);
    if (!parsed.success) throw new AppError(400, 'VALIDATION_ERROR', 'Invalid update data', parsed.error.flatten());
    const doc = await Subject.findOneAndUpdate({ _id: id.data, ownerId: req.userId }, { $set: parsed.data }, { new: true }).lean();
    if (!doc) throw new AppError(404, 'NOT_FOUND', 'Subject not found');
    sendData(res, doc);
    return;
  }

  if (req.method === 'DELETE') {
    const deleted = await Subject.findOneAndDelete({ _id: id.data, ownerId: req.userId }).lean();
    if (!deleted) throw new AppError(404, 'NOT_FOUND', 'Subject not found');
    sendData(res, { deleted: true, id: id.data });
    return;
  }

  throw new AppError(405, 'METHOD_NOT_ALLOWED', 'Method not allowed');
});
