import { NextRequest, NextResponse } from 'next/server';

import { findPharmaciesService } from '@/application/services/container';
import { apiError, apiSuccess, withApiHandler } from '@/shared/api/response';
import { APP_ERROR_CODES, isAppError } from '@/shared/errors/app-error';
import { pharmacySearchByLocationSchema } from '@/shared/validation/schemas';

export const POST = async (request: NextRequest) => {
  return withApiHandler(request, async (requestId) => {
    const body = await request.json();
    const parsed = pharmacySearchByLocationSchema.safeParse(body);

    if (!parsed.success) {
      return apiError('Invalid search parameters.', 'INVALID_INPUT', 400, requestId, parsed.error.flatten());
    }

    try {
      const data = await findPharmaciesService.search({
        queryType: 'coords',
        coordinates: {
          latitude: parsed.data.latitude,
          longitude: parsed.data.longitude
        },
        radiusMiles: parsed.data.radiusMiles
      });

      return apiSuccess(data, requestId);
    } catch (error) {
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
