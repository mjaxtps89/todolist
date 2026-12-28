import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'node:crypto';
import type { VercelRequest, VercelResponse } from '@vercel/node';
import { getEnv } from '../config/env.js';
import { AppError } from './http.js';

export const ACCESS_COOKIE = 'studyos_access';
export const REFRESH_COOKIE = 'studyos_refresh';

export interface TokenPayload {
  sub: string;
  role: 'student' | 'admin';
  type: 'access' | 'refresh';
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

export function signAccessToken(userId: string, role: 'student' | 'admin'): string {
  const env = getEnv();
  return jwt.sign({ sub: userId, role, type: 'access' }, env.JWT_ACCESS_SECRET, {
    expiresIn: env.JWT_ACCESS_EXPIRES_IN as jwt.SignOptions['expiresIn'],
  });
}

export function signRefreshToken(userId: string, role: 'student' | 'admin'): string {
  const env = getEnv();
  return jwt.sign({ sub: userId, role, type: 'refresh' }, env.JWT_REFRESH_SECRET, {
    expiresIn: env.JWT_REFRESH_EXPIRES_IN as jwt.SignOptions['expiresIn'],
  });
}

export function verifyAccessToken(token: string): TokenPayload {
  const env = getEnv();
  try {
    const payload = jwt.verify(token, env.JWT_ACCESS_SECRET) as TokenPayload;
    if (payload.type !== 'access' || !payload.sub) {
      throw new AppError(401, 'INVALID_TOKEN', 'Invalid access token');
    }
    return payload;
  } catch {
    throw new AppError(401, 'INVALID_TOKEN', 'Invalid or expired access token');
  }
}

export function verifyRefreshToken(token: string): TokenPayload {
  const env = getEnv();
  try {
    const payload = jwt.verify(token, env.JWT_REFRESH_SECRET) as TokenPayload;
    if (payload.type !== 'refresh' || !payload.sub) {
      throw new AppError(401, 'INVALID_TOKEN', 'Invalid refresh token');
    }
    return payload;
  } catch {
    throw new AppError(401, 'INVALID_TOKEN', 'Invalid or expired refresh token');
  }
}

export function parseCookies(cookieHeader?: string): Record<string, string> {
  const out: Record<string, string> = {};
  if (!cookieHeader) return out;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = decodeURIComponent(part.slice(idx + 1).trim());
    out[key] = val;
  }
  return out;
}

export function setAuthCookies(res: VercelResponse, accessToken: string, refreshToken: string): void {
  const isProd = process.env.NODE_ENV === 'production';
  const base = `HttpOnly; Path=/; SameSite=Lax${isProd ? '; Secure' : ''}`;
  res.setHeader('Set-Cookie', [
    `${ACCESS_COOKIE}=${encodeURIComponent(accessToken)}; Max-Age=900; ${base}`,
    `${REFRESH_COOKIE}=${encodeURIComponent(refreshToken)}; Max-Age=604800; ${base}`,
  ]);
}

export function clearAuthCookies(res: VercelResponse): void {
  const isProd = process.env.NODE_ENV === 'production';
  const base = `HttpOnly; Path=/; SameSite=Lax${isProd ? '; Secure' : ''}`;
  res.setHeader('Set-Cookie', [
    `${ACCESS_COOKIE}=; Max-Age=0; ${base}`,
    `${REFRESH_COOKIE}=; Max-Age=0; ${base}`,
  ]);
}

export function extractBearerOrCookie(req: VercelRequest, cookieName = ACCESS_COOKIE): string | null {
  const authHeader = req.headers.authorization;
  if (authHeader?.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  const cookies = parseCookies(req.headers.cookie);
  return cookies[cookieName] ?? null;
}
