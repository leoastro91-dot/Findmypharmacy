import { NextRequest } from 'next/server';

import { adminConfigService } from '@/application/services/container';
import { isAdminAuthenticated } from '@/app/api/v1/admin/_lib/is-admin-authenticated';
import { apiError, apiSuccess, withApiHandler } from '@/shared/api/response';
import { platformSettingsSchema } from '@/shared/validation/schemas';

export const GET = async (request: NextRequest) => {
  return withApiHandler(request, async (requestId) => {
    if (!isAdminAuthenticated(request)) {
      return apiError('Unauthorized.', 'UNAUTHORIZED', 401, requestId);
    }

    const settings = await adminConfigService.getSettings();
    return apiSuccess(settings, requestId);
  });
};

export const PUT = async (request: NextRequest) => {
  return withApiHandler(request, async (requestId) => {
    if (!isAdminAuthenticated(request)) {
      return apiError('Unauthorized.', 'UNAUTHORIZED', 401, requestId);
    }

    const body = await request.json();
    const parsed = platformSettingsSchema.safeParse(body);

    if (!parsed.success) {
      return apiError('Invalid settings payload.', 'INVALID_INPUT', 400, requestId, parsed.error.flatten());
    }

    const settings = await adminConfigService.updateSettings(parsed.data, 'admin');
    return apiSuccess(settings, requestId);
  });
};
