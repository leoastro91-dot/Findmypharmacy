import { NextRequest } from 'next/server';

import { adminConfigService } from '@/application/services/container';
import { isAdminAuthenticated } from '@/app/api/v1/admin/_lib/is-admin-authenticated';
import { apiError, apiSuccess, withApiHandler } from '@/shared/api/response';
import { APP_ERROR_CODES, isAppError } from '@/shared/errors/app-error';
import { rankingConfigSchema } from '@/shared/validation/schemas';

export const GET = async (request: NextRequest) => {
  return withApiHandler(request, async (requestId) => {
    if (!isAdminAuthenticated(request)) {
      return apiError('Unauthorized.', 'UNAUTHORIZED', 401, requestId);
    }

    const data = await adminConfigService.getRankingConfig();
    return apiSuccess(data, requestId);
  });
};

export const PUT = async (request: NextRequest) => {
  return withApiHandler(request, async (requestId) => {
    if (!isAdminAuthenticated(request)) {
      return apiError('Unauthorized.', 'UNAUTHORIZED', 401, requestId);
    }

    const body = await request.json();
    const parsed = rankingConfigSchema.safeParse(body);

    if (!parsed.success) {
      return apiError('Invalid ranking input.', 'INVALID_INPUT', 400, requestId, parsed.error.flatten());
    }

    try {
      const data = await adminConfigService.updateRankingConfig(parsed.data, 'admin');
      return apiSuccess(data, requestId);
    } catch (error) {
      if (isAppError(error, APP_ERROR_CODES.rankingWeightsMustSumToOne)) {
        return apiError('Ranking weights must sum to 1.', 'INVALID_WEIGHTS', 400, requestId);
      }

      throw error;
    }
  });
};
