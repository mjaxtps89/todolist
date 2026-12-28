import { createTaskSchema, paginationQuerySchema } from '@studyos/validation';
import { withAuth } from '../../src/middleware/index.js';
import { AppError, sendData } from '../../src/lib/http.js';
import { Task } from '../../src/models/index.js';

export default withAuth(async (req, res) => {
  if (req.method === 'GET') {
    const { page, limit } = paginationQuerySchema.parse(req.query);
    const filter: Record<string, unknown> = { ownerId: req.userId };
    if (typeof req.query.status === 'string') filter.status = req.query.status;
    if (typeof req.query.priority === 'string') filter.priority = req.query.priority;
    if (typeof req.query.subjectId === 'string') filter.subjectId = req.query.subjectId;

    const [items, total] = await Promise.all([
      Task.find(filter).sort({ dueDate: 1, createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
      Task.countDocuments(filter),
    ]);
    res.status(200).json({ data: items, meta: { page, limit, total, hasMore: page * limit < total } });
    return;
  }

  if (req.method === 'POST') {
    const parsed = createTaskSchema.safeParse(req.body);
    if (!parsed.success) throw new AppError(400, 'VALIDATION_ERROR', 'Invalid task data', parsed.error.flatten());
    const task = await Task.create({
      ...parsed.data,
      dueDate: parsed.data.dueDate ? new Date(parsed.data.dueDate) : undefined,
      completedAt: parsed.data.status === 'done' ? new Date() : undefined,
      ownerId: req.userId,
    });
    sendData(res, task, 201);
    return;
  }

  throw new AppError(405, 'METHOD_NOT_ALLOWED', 'Method not allowed');
});
