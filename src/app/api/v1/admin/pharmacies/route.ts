import { NextRequest } from 'next/server';

import { adminConfigService } from '@/application/services/container';
import { isAdminAuthenticated } from '@/app/api/v1/admin/_lib/is-admin-authenticated';
import { apiError, apiSuccess, withApiHandler } from '@/shared/api/response';

export const GET = async (request: NextRequest) => {
  return withApiHandler(request, async (requestId) => {
    if (!isAdminAuthenticated(request)) {
      return apiError('Unauthorized.', 'UNAUTHORIZED', 401, requestId);
    }

    const pharmacies = await adminConfigService.listPharmacies();
    return apiSuccess(pharmacies, requestId);
  });
};
