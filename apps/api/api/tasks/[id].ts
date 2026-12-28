import { objectIdSchema, updateTaskSchema } from '@studyos/validation';
import { withAuth } from '../../src/middleware/index.js';
import { AppError, sendData } from '../../src/lib/http.js';
import { Task } from '../../src/models/index.js';

export default withAuth(async (req, res) => {
  const id = objectIdSchema.safeParse(req.query.id);
  if (!id.success) throw new AppError(400, 'INVALID_ID', 'Invalid task ID');

  if (req.method === 'PATCH') {
    const parsed = updateTaskSchema.safeParse(req.body);
    if (!parsed.success) throw new AppError(400, 'VALIDATION_ERROR', 'Invalid task update', parsed.error.flatten());
    const update: Record<string, unknown> = { ...parsed.data };
    if (parsed.data.dueDate) update.dueDate = new Date(parsed.data.dueDate);
    if (parsed.data.status === 'done') update.completedAt = new Date();
    const doc = await Task.findOneAndUpdate({ _id: id.data, ownerId: req.userId }, { $set: update }, { new: true }).lean();
    if (!doc) throw new AppError(404, 'NOT_FOUND', 'Task not found');
    sendData(res, doc);
    return;
  }

  if (req.method === 'DELETE') {
    const deleted = await Task.findOneAndDelete({ _id: id.data, ownerId: req.userId }).lean();
    if (!deleted) throw new AppError(404, 'NOT_FOUND', 'Task not found');
    sendData(res, { deleted: true, id: id.data });
    return;
  }

  throw new AppError(405, 'METHOD_NOT_ALLOWED', 'Method not allowed');
});
