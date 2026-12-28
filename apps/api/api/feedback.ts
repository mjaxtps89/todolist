import { withHandler } from '../src/middleware/index.js';
import { sendData, AppError } from '../src/lib/http.js';
import { Feedback } from '../src/models/index.js';

const ALLOWED_CATEGORIES = new Set(['feature', 'review', 'bug', 'contact']);

export default withHandler(
  async (req, res) => {
    if (req.method !== 'POST') {
      throw new AppError(405, 'METHOD_NOT_ALLOWED', 'Only POST is allowed');
    }

    const body = (req.body ?? {}) as {
      category?: string;
      name?: string;
      email?: string;
      rating?: number;
      message?: string;
    };

    const message = typeof body.message === 'string' ? body.message.trim() : '';
    if (!message) {
      throw new AppError(400, 'VALIDATION_ERROR', 'Message is required');
    }

    const category = ALLOWED_CATEGORIES.has(body.category ?? '')
      ? (body.category as 'feature' | 'review' | 'bug' | 'contact')
      : 'feature';

    const doc = await Feedback.create({
      category,
      name: typeof body.name === 'string' && body.name.trim() ? body.name.trim() : undefined,
      email: typeof body.email === 'string' && body.email.trim() ? body.email.trim() : undefined,
      rating:
        typeof body.rating === 'number' && body.rating >= 1 && body.rating <= 5
          ? body.rating
          : undefined,
      message,
    });

    return sendData(res, { id: doc._id.toString(), saved: true }, 201);
  },
  { requireDb: true },
);
