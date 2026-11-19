import jwt from 'jsonwebtoken';
import type { CookieOptions } from 'express';
import { env } from './env';

export const COOKIE_NAME = 'token';
export const TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000;

export type TokenPayload = {
  userId: number;
};

export const cookieOptions: CookieOptions = {
  httpOnly: true,
  sameSite: 'lax',
  secure: env.NODE_ENV === 'production',
  path: '/',
  maxAge: TOKEN_TTL_MS,
};

export const clearCookieOptions: CookieOptions = {
  httpOnly: true,
  sameSite: 'lax',
  secure: env.NODE_ENV === 'production',
  path: '/',
};

export function signToken(userId: number): string {
  return jwt.sign({ userId }, env.JWT_SECRET, { expiresIn: '7d' });
}

export function verifyToken(token: string): TokenPayload | null {
  try {
    const decoded = jwt.verify(token, env.JWT_SECRET);

    if (typeof decoded === 'string' || typeof decoded.userId !== 'number') {
      return null;
    }

    return { userId: decoded.userId };
  } catch {
    return null;
  }
}
