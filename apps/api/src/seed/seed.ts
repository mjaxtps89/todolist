import 'dotenv/config';
import { connectDB } from '../config/db.js';
import { hashPassword } from '../lib/auth.js';
import {
  Achievement,
  Flashcard,
  FlashcardDeck,
  Subject,
  Task,
  User,
  UserSettings,
} from '../models/index.js';

async function main() {
  await connectDB();

  const email = 'demo@studyos.app';
  let user = await User.findOne({ email });
  if (!user) {
    user = await User.create({
      email,
      name: 'Alex Morgan',
      passwordHash: await hashPassword('StudyOS123!'),
      role: 'student',
      isVerified: true,
    });
    await UserSettings.create({ ownerId: user._id });
  }

  const math = await Subject.findOneAndUpdate(
    { ownerId: user._id, name: 'Mathematics' },
    { ownerId: user._id, name: 'Mathematics', code: 'MATH 201', color: '#3B82F6', icon: 'calculator' },
    { upsert: true, new: true },
  );

  await Task.findOneAndUpdate(
    { ownerId: user._id, title: 'Complete Linear Algebra Problem Set 3' },
    {
      ownerId: user._id,
      subjectId: math._id,
      title: 'Complete Linear Algebra Problem Set 3',
      priority: 'high',
      status: 'in_progress',
      dueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
      estimatedMin: 60,
    },
    { upsert: true },
  );

  const deck = await FlashcardDeck.findOneAndUpdate(
    { ownerId: user._id, title: 'Linear Algebra Essentials' },
    { ownerId: user._id, subjectId: math._id, title: 'Linear Algebra Essentials', cardCount: 2 },
    { upsert: true, new: true },
  );

  await Flashcard.findOneAndUpdate(
    { ownerId: user._id, deckId: deck._id, front: 'What is a determinant?' },
    {
      ownerId: user._id,
      deckId: deck._id,
      front: 'What is a determinant?',
      back: 'A scalar value that can be computed from a square matrix and encodes scaling & invertibility.',
    },
    { upsert: true },
  );

  await Achievement.findOneAndUpdate(
    { code: 'first_focus' },
    {
      code: 'first_focus',
      title: 'First Focus',
      description: 'Complete your first Pomodoro focus session.',
      icon: 'flame',
      category: 'focus',
      threshold: 1,
    },
    { upsert: true },
  );

  console.log('Seed completed. Demo login: demo@studyos.app / StudyOS123!');
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
