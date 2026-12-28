import { loginSchema } from '@studyos/validation';
import { withHandler, checkRateLimit } from '../../src/middleware/index.js';
import { AppError, sendData } from '../../src/lib/http.js';
import {
  hashToken,
  setAuthCookies,
  signAccessToken,
  signRefreshToken,
  verifyPassword,
} from '../../src/lib/auth.js';
import { User } from '../../src/models/index.js';

export default withHandler(async (req, res) => {
  if (req.method !== 'POST') throw new AppError(405, 'METHOD_NOT_ALLOWED', 'Method not allowed');

  const ip = String(req.headers['x-forwarded-for'] ?? 'local');
  checkRateLimit(`login:${ip}`, 15, 60_000);

  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    throw new AppError(400, 'VALIDATION_ERROR', 'Invalid credentials payload', parsed.error.flatten());
  }

  const user = await User.findOne({ email: parsed.data.email });
  if (!user || !(await verifyPassword(parsed.data.password, user.passwordHash))) {
    throw new AppError(401, 'INVALID_CREDENTIALS', 'Invalid email or password');
  }

  const accessToken = signAccessToken(user._id.toString(), user.role);
  const refreshToken = signRefreshToken(user._id.toString(), user.role);
  user.refreshTokenHash = hashToken(refreshToken);
  await user.save();

  setAuthCookies(res, accessToken, refreshToken);
  sendData(res, {
    user: {
      id: user._id.toString(),
      email: user.email,
      name: user.name,
      avatarUrl: user.avatarUrl,
      role: user.role,
      isVerified: user.isVerified,
      createdAt: user.createdAt.toISOString(),
    },
    accessToken,
    refreshToken,
  });
});
