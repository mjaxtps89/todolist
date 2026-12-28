import { withHandler } from '../src/middleware/index.js';
import { sendData } from '../src/lib/http.js';

export default withHandler(
  async (_req, res) => {
    sendData(res, { status: 'ok', service: 'studyos-api', timestamp: new Date().toISOString() });
  },
  { requireDb: false },
);
