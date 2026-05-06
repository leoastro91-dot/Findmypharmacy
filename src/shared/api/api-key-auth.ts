import { NextRequest, NextResponse } from 'next/server';

import { env } from '@/config/env';
import { apiError } from '@/shared/api/response';
import { ApiResponse } from '@/shared/api/types';

const extractBearerToken = (authorization: string | null): string | null => {
  if (!authorization) {
    return null;
  }

  const match = authorization.match(/^Bearer\s+(.+)$/i);
  if (!match) {
    return null;
  }

  return match[1]?.trim() || null;
};

export const requireApiKey = (
  request: NextRequest,
  requestId: string
): NextResponse<ApiResponse<null>> | null => {
  const token = extractBearerToken(request.headers.get('authorization'));

  if (!token) {
    return apiError('Authorization header is required.', 'MISSING_API_KEY', 401, requestId);
  }

  if (!env.API_KEYS.includes(token)) {
    return apiError('API key is not allowed.', 'INVALID_API_KEY', 403, requestId);
  }

  return null;
};
