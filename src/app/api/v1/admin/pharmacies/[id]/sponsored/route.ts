import { NextRequest } from 'next/server';

import { adminConfigService } from '@/application/services/container';
import { isAdminAuthenticated } from '@/app/api/v1/admin/_lib/is-admin-authenticated';
import { apiError, apiSuccess, withApiHandler } from '@/shared/api/response';
import { APP_ERROR_CODES, isAppError } from '@/shared/errors/app-error';
import { sponsoredUpdateSchema } from '@/shared/validation/schemas';

export const PATCH = async (
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) => {
  return withApiHandler(request, async (requestId) => {
    if (!isAdminAuthenticated(request)) {
      return apiError('Unauthorized.', 'UNAUTHORIZED', 401, requestId);
    }

    const body = await request.json();
    const parsed = sponsoredUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return apiError('Invalid sponsored input.', 'INVALID_INPUT', 400, requestId, parsed.error.flatten());
    }

    const { id } = await context.params;

    try {
      const data = await adminConfigService.setSponsoredStatus(id, parsed.data, 'admin');
      return apiSuccess(data, requestId);
    } catch (error) {
      if (isAppError(error, APP_ERROR_CODES.pharmacyNotFound)) {
        return apiError('Pharmacy not found.', 'PHARMACY_NOT_FOUND', 404, requestId);
      }

      throw error;
    }
  });
};
