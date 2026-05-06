import { NextRequest, NextResponse } from 'next/server';

import { findPharmaciesService } from '@/application/services/container';
import { apiError, apiSuccess, withApiHandler } from '@/shared/api/response';
import { APP_ERROR_CODES, isAppError } from '@/shared/errors/app-error';
import { pharmacySearchInputSchema } from '@/shared/validation/schemas';

export const POST = async (request: NextRequest) => {
  return withApiHandler(request, async (requestId) => {
    const body = await request.json();
    const parsed = pharmacySearchInputSchema.safeParse(body);

    if (!parsed.success) {
      return apiError('Invalid search parameters.', 'INVALID_INPUT', 400, requestId, parsed.error.flatten());
    }

    const input = parsed.data;

    try {
      const response = await findPharmaciesService.search({
        queryType: input.queryType,
        zipCode: input.zipCode,
        coordinates:
          input.queryType === 'coords' && typeof input.latitude === 'number' && typeof input.longitude === 'number'
            ? {
                latitude: input.latitude,
                longitude: input.longitude
              }
            : undefined,
        radiusMiles: input.radiusMiles
      });

      return apiSuccess(response, requestId);
    } catch (error) {
      if (isAppError(error, APP_ERROR_CODES.zipNotFound)) {
        return apiError('ZIP code not supported yet.', 'ZIP_NOT_FOUND', 404, requestId);
      }

      if (isAppError(error, APP_ERROR_CODES.searchTypeDisabled)) {
        return apiError('Search type is disabled by settings.', 'SEARCH_TYPE_DISABLED', 400, requestId);
      }

      if (isAppError(error, APP_ERROR_CODES.outsideUsGeo)) {
        return apiError('Coordinates are outside supported U.S. geography.', 'OUTSIDE_US_GEO', 400, requestId);
      }

      if (isAppError(error, APP_ERROR_CODES.providerError)) {
        return apiError('Provider request failed.', 'PROVIDER_ERROR', 502, requestId);
      }

      throw error;
    }
  });
};

export const OPTIONS = async () => NextResponse.json({}, { status: 200 });
