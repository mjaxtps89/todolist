import {
  accessibilitySettingsSchema,
  appearanceSettingsSchema,
  flashcardPreferencesSchema,
  notificationSettingsSchema,
  quizPreferencesSchema,
  settingsCategorySchema,
  studyPreferencesSchema,
} from '@studyos/validation';
import { withAuth } from '../../src/middleware/index.js';
import { AppError, sendData } from '../../src/lib/http.js';
import { UserSettings } from '../../src/models/index.js';

const categorySchemas = {
  appearance: appearanceSettingsSchema,
  notifications: notificationSettingsSchema,
  studyPreferences: studyPreferencesSchema,
  quizPreferences: quizPreferencesSchema,
  flashcardPreferences: flashcardPreferencesSchema,
  accessibility: accessibilitySettingsSchema,
} as const;

export default withAuth(async (req, res) => {
  const rawCategory = Array.isArray(req.query.category) ? req.query.category[0] : req.query.category;
  const catParsed = settingsCategorySchema.safeParse(rawCategory);
  if (!catParsed.success) {
    throw new AppError(400, 'INVALID_CATEGORY', 'Invalid settings category');
  }
  const category = catParsed.data;

  if (req.method === 'GET') {
    const settings =
      (await UserSettings.findOne({ ownerId: req.userId }).lean()) ??
      (await UserSettings.create({ ownerId: req.userId })).toObject();
    sendData(res, settings[category]);
    return;
  }

  if (req.method === 'PATCH') {
    const parsed = categorySchemas[category].safeParse(req.body);
    if (!parsed.success) {
      throw new AppError(400, 'VALIDATION_ERROR', 'Invalid settings data', parsed.error.flatten());
    }

    // Use dot notation so partial updates never overwrite unrelated fields in this category
    const $set: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(parsed.data)) {
      if (value !== undefined) {
        $set[`${category}.${key}`] = value;
      }
    }

    const updated = await UserSettings.findOneAndUpdate(
      { ownerId: req.userId },
      { $set },
      { new: true, upsert: true },
    ).lean();

    sendData(res, updated[category]);
    return;
  }

  throw new AppError(405, 'METHOD_NOT_ALLOWED', 'Method not allowed');
});
