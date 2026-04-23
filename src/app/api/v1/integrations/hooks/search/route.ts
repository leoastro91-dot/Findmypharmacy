import { NextRequest } from 'next/server';

import { prisma } from '@/infrastructure/db/prisma';
import { apiSuccess, withApiHandler } from '@/shared/api/response';

export const POST = async (request: NextRequest) => {
  return withApiHandler(request, async (requestId) => {
    const body = await request.json();

    await prisma.externalSyncLog.create({
      data: {
        integrationName: 'external-app',
        syncType: 'INBOUND_HOOK',
        status: 'RECEIVED',
        details: body
      }
    });

    return apiSuccess({ accepted: true }, requestId);
  });
};
