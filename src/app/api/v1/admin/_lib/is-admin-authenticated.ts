import { NextRequest } from 'next/server';

import { adminSessionCookie, verifySessionToken } from '@/infrastructure/auth/admin-auth';

export const isAdminAuthenticated = (request: NextRequest): boolean => {
  const cookie = request.cookies.get(adminSessionCookie.name)?.value;
  return cookie ? verifySessionToken(cookie) : false;
};
