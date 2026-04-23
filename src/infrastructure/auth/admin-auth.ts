import { createHash, createHmac, timingSafeEqual } from 'node:crypto';

import { env } from '@/config/env';

const SESSION_COOKIE = 'fmp_admin_session';

const hash = (value: string): string => createHash('sha256').update(value).digest('hex');

export const verifyAdminCredentials = (email: string, password: string): boolean => {
  return email.toLowerCase() === env.ADMIN_EMAIL.toLowerCase() && hash(password) === hash(env.ADMIN_PASSWORD);
};

export const createSessionToken = (email: string): string => {
  const payload = `${email.toLowerCase()}:${Date.now()}`;
  const signature = createHmac('sha256', env.ADMIN_SESSION_SECRET).update(payload).digest('hex');
  return `${payload}:${signature}`;
};

export const verifySessionToken = (token: string): boolean => {
  const parts = token.split(':');
  if (parts.length !== 3) {
    return false;
  }

  const [email, timestamp, signature] = parts;
  if (!email || !timestamp || !signature) {
    return false;
  }

  const payload = `${email}:${timestamp}`;
  const expected = createHmac('sha256', env.ADMIN_SESSION_SECRET).update(payload).digest('hex');

  const signatureBuffer = Buffer.from(signature);
  const expectedBuffer = Buffer.from(expected);

  if (signatureBuffer.length !== expectedBuffer.length) {
    return false;
  }

  return timingSafeEqual(signatureBuffer, expectedBuffer);
};

export const adminSessionCookie = {
  name: SESSION_COOKIE,
  options: {
    httpOnly: true,
    secure: env.NODE_ENV === 'production',
    sameSite: 'lax' as const,
    path: '/',
    maxAge: 60 * 60 * 8
  }
};
