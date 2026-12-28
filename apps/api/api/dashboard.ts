import { withAuth } from '../src/middleware/index.js';
import { AppError, sendData } from '../src/lib/http.js';
import {
  CalendarEvent,
  Flashcard,
  StudySession,
  Task,
  UserSettings,
} from '../src/models/index.js';

export default withAuth(async (req, res) => {
  if (req.method !== 'GET') throw new AppError(405, 'METHOD_NOT_ALLOWED', 'Method not allowed');

  const now = new Date();
  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  const [settings, todaySessions, pendingTasksCount, completedTodayCount, dueFlashcardsCount, upcomingTasks, upcomingEvents, recentSessions] =
    await Promise.all([
      UserSettings.findOne({ ownerId: req.userId }).lean(),
      StudySession.find({ ownerId: req.userId, completed: true, createdAt: { $gte: startOfDay } }).lean(),
      Task.countDocuments({ ownerId: req.userId, status: { $ne: 'done' } }),
      Task.countDocuments({ ownerId: req.userId, status: 'done', completedAt: { $gte: startOfDay } }),
      Flashcard.countDocuments({ ownerId: req.userId, nextReviewAt: { $lte: now } }),
      Task.find({ ownerId: req.userId, status: { $ne: 'done' } }).sort({ dueDate: 1 }).limit(5).lean(),
      CalendarEvent.find({ ownerId: req.userId, startAt: { $gte: startOfDay } }).sort({ startAt: 1 }).limit(5).lean(),
      StudySession.find({ ownerId: req.userId }).sort({ createdAt: -1 }).limit(5).lean(),
    ]);

  const todayStudyMinutes = todaySessions.reduce((sum, s) => sum + s.durationMin, 0);

  sendData(res, {
    todayStudyMinutes,
    dailyTargetMinutes: settings?.pomodoro.dailyTargetMin ?? 120,
    streakDays: todayStudyMinutes > 0 ? 1 : 0,
    tasksCompletedToday: completedTodayCount,
    pendingTasksCount,
    dueFlashcardsCount,
    upcomingTasks,
    upcomingEvents,
    recentSessions,
  });
});
