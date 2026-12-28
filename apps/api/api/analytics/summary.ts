import { withAuth } from '../src/middleware/index.js';
import { AppError, sendData } from '../src/lib/http.js';
import { QuizAttempt, StudySession, Task } from '../src/models/index.js';

export default withAuth(async (req, res) => {
  if (req.method !== 'GET') throw new AppError(405, 'METHOD_NOT_ALLOWED', 'Method not allowed');

  const range = req.query.range === '30d' ? '30d' : req.query.range === '90d' ? '90d' : '7d';
  const days = range === '90d' ? 90 : range === '30d' ? 30 : 7;
  const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

  const [sessions, completedTasks, attempts] = await Promise.all([
    StudySession.find({ ownerId: req.userId, completed: true, createdAt: { $gte: since } }).lean(),
    Task.countDocuments({ ownerId: req.userId, status: 'done', completedAt: { $gte: since } }),
    QuizAttempt.find({ ownerId: req.userId, completedAt: { $gte: since } }).lean(),
  ]);

  const totalStudyMinutes = sessions.reduce((sum, s) => sum + s.durationMin, 0);
  const averageQuizScore =
    attempts.length > 0
      ? Math.round(attempts.reduce((sum, a) => sum + a.percentage, 0) / attempts.length)
      : 0;

  const byDay = new Map<string, number>();
  for (const s of sessions) {
    const key = new Date((s as { createdAt?: Date }).createdAt ?? Date.now()).toISOString().slice(0, 10);
    byDay.set(key, (byDay.get(key) ?? 0) + s.durationMin);
  }

  sendData(res, {
    range,
    totalStudyMinutes,
    completedTasks,
    averageQuizScore,
    dailyStudy: Array.from(byDay.entries()).map(([date, minutes]) => ({ date, minutes })),
    subjectBreakdown: [],
  });
});
