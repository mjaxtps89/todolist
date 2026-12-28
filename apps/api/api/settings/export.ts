import { withAuth } from '../../src/middleware/index.js';
import { AppError, sendData } from '../../src/lib/http.js';
import {
  CalendarEvent,
  Flashcard,
  FlashcardDeck,
  Note,
  StudySession,
  Subject,
  Task,
  UserSettings,
} from '../../src/models/index.js';

export default withAuth(async (req, res) => {
  if (req.method !== 'GET') {
    throw new AppError(405, 'METHOD_NOT_ALLOWED', 'Method not allowed');
  }

  const [settings, subjects, tasks, notes, sessions, decks, flashcards, events] = await Promise.all([
    UserSettings.findOne({ ownerId: req.userId }).lean(),
    Subject.find({ ownerId: req.userId }).lean(),
    Task.find({ ownerId: req.userId }).lean(),
    Note.find({ ownerId: req.userId }).lean(),
    StudySession.find({ ownerId: req.userId }).lean(),
    FlashcardDeck.find({ ownerId: req.userId }).lean(),
    Flashcard.find({ ownerId: req.userId }).lean(),
    CalendarEvent.find({ ownerId: req.userId }).lean(),
  ]);

  res.setHeader('Content-Disposition', 'attachment; filename="studyos-export.json"');
  sendData(res, {
    exportedAt: new Date().toISOString(),
    settings,
    subjects,
    tasks,
    notes,
    sessions,
    decks,
    flashcards,
    events,
  });
});
