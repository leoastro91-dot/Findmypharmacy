import { NextRequest, NextResponse } from 'next/server';

import { findPharmaciesService } from '@/application/services/container';
import { apiError, apiSuccess, withApiHandler } from '@/shared/api/response';

export const GET = async (
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) => {
  return withApiHandler(request, async (requestId) => {
    const { id } = await context.params;
    const detail = await findPharmaciesService.getDetail(id);

    if (!detail) {
      return apiError('Pharmacy not found.', 'PHARMACY_NOT_FOUND', 404, requestId);
    }

    return apiSuccess(detail, requestId);
  });
};

export const OPTIONS = async () => NextResponse.json({}, { status: 200 });
