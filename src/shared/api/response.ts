import { NextRequest, NextResponse } from 'next/server';

import { env } from '@/config/env';
import { ApiResponse } from '@/shared/api/types';

const API_VERSION = 'v1';

const getRequestId = (): string => {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
};

const buildMeta = (requestId: string) => ({
  version: API_VERSION,
  timestamp: new Date().toISOString(),
  requestId
});

export const apiSuccess = <T>(data: T, requestId: string): NextResponse<ApiResponse<T>> => {
  return NextResponse.json(
    {
      success: true,
      data,
      error: null,
      meta: buildMeta(requestId)
    },
    { status: 200 }
  );
};

export const apiError = (
  message: string,
  code: string,
  status: number,
  requestId: string,
  details?: unknown
): NextResponse<ApiResponse<null>> => {
  return NextResponse.json(
    {
      success: false,
      data: null,
      error: {
        code,
        message,
        details
      },
      meta: buildMeta(requestId)
    },
    { status }
  );
};

export const withApiHandler = async <T>(
  request: NextRequest,
  handler: (requestId: string) => Promise<NextResponse<ApiResponse<T>>>
): Promise<NextResponse<ApiResponse<T | null>>> => {
  const requestId = getRequestId();
  const allowedOrigins = env.ALLOWED_ORIGINS.split(',').map((origin) => origin.trim());
  const requestOrigin = request.headers.get('origin');
  const corsOrigin =
    requestOrigin && allowedOrigins.includes(requestOrigin) ? requestOrigin : allowedOrigins[0] ?? '*';

  try {
    const response = await handler(requestId);
    response.headers.set('Access-Control-Allow-Origin', corsOrigin);
    response.headers.set('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,OPTIONS');
    response.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    response.headers.set('X-API-Version', API_VERSION);
    return response;
  } catch (error) {
    return apiError(
      'Unexpected server error.',
      'UNEXPECTED_ERROR',
      500,
      requestId,
      error instanceof Error ? error.message : error
    );
  }
};
