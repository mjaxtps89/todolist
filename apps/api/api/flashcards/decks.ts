import { createDeckSchema } from '@studyos/validation';
import { withAuth } from '../../src/middleware/index.js';
import { AppError, sendData } from '../../src/lib/http.js';
import { FlashcardDeck } from '../../src/models/index.js';

export default withAuth(async (req, res) => {
  if (req.method === 'GET') {
    const decks = await FlashcardDeck.find({ ownerId: req.userId }).sort({ updatedAt: -1 }).lean();
    sendData(res, decks);
    return;
  }

  if (req.method === 'POST') {
    const parsed = createDeckSchema.safeParse(req.body);
    if (!parsed.success) throw new AppError(400, 'VALIDATION_ERROR', 'Invalid deck data', parsed.error.flatten());
    const deck = await FlashcardDeck.create({ ...parsed.data, ownerId: req.userId });
    sendData(res, deck, 201);
    return;
  }

  throw new AppError(405, 'METHOD_NOT_ALLOWED', 'Method not allowed');
});
