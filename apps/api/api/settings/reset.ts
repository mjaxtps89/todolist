import { withAuth } from '../../src/middleware/index.js';
import { AppError, sendData } from '../../src/lib/http.js';
import { UserSettings } from '../../src/models/index.js';

export default withAuth(async (req, res) => {
  if (req.method !== 'POST') {
    throw new AppError(405, 'METHOD_NOT_ALLOWED', 'Method not allowed');
  }

  await UserSettings.findOneAndDelete({ ownerId: req.userId });
  const defaults = (await UserSettings.create({ ownerId: req.userId })).toObject();
  sendData(res, defaults);
});
