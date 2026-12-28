import type { VercelRequest, VercelResponse } from '@vercel/node';
import { connectDB } from '../config/db.js';
import { extractBearerOrCookie, verifyAccessToken } from '../lib/auth.js';
import { AppError, sendError } from '../lib/http.js';

export interface AuthedRequest extends VercelRequest {
  userId: string;
  userRole: 'student' | 'admin';
}

const rateBuckets = new Map<string, { count: number; resetAt: number }>();

export function applyCors(req: VercelRequest, res: VercelResponse): boolean {
  // CORS should not require auth-only environment variables for public routes.
  const allowedOrigin = process.env.WEB_ORIGIN ?? 'http://localhost:5173';
  const origin = req.headers.origin;
  if (origin && (origin === allowedOrigin || process.env.NODE_ENV !== 'production')) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Access-Control-Allow-Credentials', 'true');
  }
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PATCH,DELETE,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');

  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return true;
  }
  return false;
}

export function checkRateLimit(key: string, maxRequests = 20, windowMs = 60_000): void {
  const now = Date.now();
  const bucket = rateBuckets.get(key);
  if (!bucket || bucket.resetAt <= now) {
    rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
    return;
  }
  bucket.count += 1;
  if (bucket.count > maxRequests) {
    throw new AppError(429, 'RATE_LIMITED', 'Too many requests. Please try again later.');
  }
}

export function withHandler(
  handler: (req: VercelRequest, res: VercelResponse) => Promise<void>,
  options: { requireDb?: boolean } = { requireDb: true },
) {
  return async (req: VercelRequest, res: VercelResponse): Promise<void> => {
    try {
      if (applyCors(req, res)) return;
      if (options.requireDb !== false) {
        await connectDB();
      }
      await handler(req, res);
    } catch (err) {
      sendError(res, err);
    }
  };
}

export function withAuth(
  handler: (req: AuthedRequest, res: VercelResponse) => Promise<void>,
) {
  return withHandler(async (req, res) => {
    const token = extractBearerOrCookie(req);
    if (!token) {
      throw new AppError(401, 'UNAUTHORIZED', 'Authentication required');
    }
    const payload = verifyAccessToken(token);
    const authed = req as AuthedRequest;
    authed.userId = payload.sub;
    authed.userRole = payload.role;
    await handler(authed, res);
  });
}
