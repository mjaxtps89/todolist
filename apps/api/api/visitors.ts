import { withHandler } from '../src/middleware/index.js';
import { sendData, AppError } from '../src/lib/http.js';
import { SiteMetric } from '../src/models/index.js';

export default withHandler(
  async (req, res) => {
    if (req.method === 'POST') {
      const doc = await SiteMetric.findOneAndUpdate(
        { key: 'visitors' },
        { $inc: { count: 1 } },
        { new: true, upsert: true },
      ).lean();
      return sendData(res, { count: doc?.count ?? 1 });
    }

    if (req.method === 'GET') {
      const doc = await SiteMetric.findOne({ key: 'visitors' }).lean();
      return sendData(res, { count: doc?.count ?? 0 });
    }

    throw new AppError(405, 'METHOD_NOT_ALLOWED', 'Only GET and POST are allowed');
  },
  { requireDb: true },
);
