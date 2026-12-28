import { withHandler } from '../../src/middleware/index.js';
import { clearAuthCookies } from '../../src/lib/auth.js';
import { sendData } from '../../src/lib/http.js';

export default withHandler(
  async (_req, res) => {
    clearAuthCookies(res);
    sendData(res, { loggedOut: true });
  },
  { requireDb: false },
);
