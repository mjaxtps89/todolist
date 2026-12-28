import { updateSettingsSchema } from '@studyos/validation';
import { withAuth } from '../src/middleware/index.js';
import { AppError, sendData } from '../src/lib/http.js';
import { UserSettings } from '../src/models/index.js';

export default withAuth(async (req, res) => {
  if (req.method === 'GET') {
    const settings =
      (await UserSettings.findOne({ ownerId: req.userId }).lean()) ??
      (await UserSettings.create({ ownerId: req.userId })).toObject();
    sendData(res, settings);
    return;
  }

  if (req.method === 'PATCH') {
    const parsed = updateSettingsSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError(400, 'VALIDATION_ERROR', 'Invalid settings data', parsed.error.flatten());
    }
    const updated = await UserSettings.findOneAndUpdate(
      { ownerId: req.userId },
      { $set: parsed.data },
      { new: true, upsert: true },
    ).lean();
    sendData(res, updated);
    return;
  }

  throw new AppError(405, 'METHOD_NOT_ALLOWED', 'Method not allowed');
});
