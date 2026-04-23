import { NextRequest, NextResponse } from 'next/server';

import {
  adminSessionCookie,
  createSessionToken,
  verifyAdminCredentials
} from '@/infrastructure/auth/admin-auth';
import { apiError, apiSuccess, withApiHandler } from '@/shared/api/response';
import { adminLoginSchema } from '@/shared/validation/schemas';

export const POST = async (request: NextRequest) => {
  return withApiHandler(request, async (requestId) => {
    const body = await request.json();
    const parsed = adminLoginSchema.safeParse(body);

    if (!parsed.success) {
      return apiError('Invalid credentials payload.', 'INVALID_INPUT', 400, requestId);
    }

    if (!verifyAdminCredentials(parsed.data.email, parsed.data.password)) {
      return apiError('Invalid credentials.', 'INVALID_CREDENTIALS', 401, requestId);
    }

    const token = createSessionToken(parsed.data.email);
    const response = apiSuccess({ loggedIn: true }, requestId);

    response.cookies.set(adminSessionCookie.name, token, adminSessionCookie.options);

    return response;
  });
};

export const DELETE = async (request: NextRequest) => {
  return withApiHandler(request, async (requestId) => {
    const response = apiSuccess({ loggedOut: true }, requestId);
    response.cookies.set(adminSessionCookie.name, '', {
      ...adminSessionCookie.options,
      maxAge: 0
    });
    return response;
  });
};

export const OPTIONS = async () => NextResponse.json({}, { status: 200 });
