import { NextRequest, NextResponse } from 'next/server';

import { findDoctorsService } from '@/application/services/container';
import { apiError, apiSuccess, withApiHandler } from '@/shared/api/response';
import { APP_ERROR_CODES, isAppError } from '@/shared/errors/app-error';
import { doctorByNameQuerySchema } from '@/shared/validation/schemas';

export const GET = async (request: NextRequest) => {
  return withApiHandler(request, async (requestId) => {
    const parsed = doctorByNameQuerySchema.safeParse({
      name: request.nextUrl.searchParams.get('name') ?? '',
      zip: request.nextUrl.searchParams.get('zip') ?? undefined,
      radius: request.nextUrl.searchParams.get('radius') ?? undefined
    });

    if (!parsed.success) {
      return apiError('Invalid query parameters.', 'INVALID_INPUT', 422, requestId, parsed.error.flatten());
    }

    try {
      const response = await findDoctorsService.searchByName({
        name: parsed.data.name,
        zipCode: parsed.data.zip,
        radiusMiles: parsed.data.radius
      });

      return apiSuccess(response.results, requestId);
    } catch (error) {
      if (isAppError(error, APP_ERROR_CODES.zipNotFound)) {
        return apiError('ZIP code not found.', 'ZIP_NOT_FOUND', 404, requestId);
      }

      if (isAppError(error, APP_ERROR_CODES.providerError)) {
        return apiError('Provider failed to return a valid response.', 'PROVIDER_ERROR', 502, requestId);
      }

      if (error instanceof Error) {
        return apiError('Doctor provider request failed.', 'PROVIDER_ERROR', 502, requestId, error.message);
      }

      throw error;
    }
  });
};

export const OPTIONS = async () => NextResponse.json({}, { status: 200 });
