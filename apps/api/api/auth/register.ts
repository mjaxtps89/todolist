import { registerSchema } from '@studyos/validation';
import { withHandler, checkRateLimit } from '../../src/middleware/index.js';
import { AppError, sendData } from '../../src/lib/http.js';
import {
  hashPassword,
  hashToken,
  setAuthCookies,
  signAccessToken,
  signRefreshToken,
} from '../../src/lib/auth.js';
import { User, UserSettings } from '../../src/models/index.js';

export default withHandler(async (req, res) => {
  if (req.method !== 'POST') throw new AppError(405, 'METHOD_NOT_ALLOWED', 'Method not allowed');

  const ip = String(req.headers['x-forwarded-for'] ?? 'local');
  checkRateLimit(`register:${ip}`, 10, 60_000);

  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    throw new AppError(400, 'VALIDATION_ERROR', 'Invalid registration data', parsed.error.flatten());
  }

  const existing = await User.findOne({ email: parsed.data.email }).lean();
  if (existing) throw new AppError(409, 'EMAIL_EXISTS', 'An account with this email already exists');

  const passwordHash = await hashPassword(parsed.data.password);
  const user = await User.create({
    email: parsed.data.email,
    name: parsed.data.name,
    passwordHash,
    role: 'student',
  });

  await UserSettings.create({ ownerId: user._id });

  const accessToken = signAccessToken(user._id.toString(), user.role);
  const refreshToken = signRefreshToken(user._id.toString(), user.role);
  user.refreshTokenHash = hashToken(refreshToken);
  await user.save();

  setAuthCookies(res, accessToken, refreshToken);
  sendData(
    res,
    {
      user: {
        id: user._id.toString(),
        email: user.email,
        name: user.name,
        role: user.role,
        isVerified: user.isVerified,
        createdAt: user.createdAt.toISOString(),
      },
      accessToken,
      refreshToken,
    },
    201,
  );
});
