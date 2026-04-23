import { Prisma } from '@prisma/client';

import { IntegrationEventPublisher } from '@/domain/events/integration-event-publisher';
import { prisma } from '@/infrastructure/db/prisma';

export class PrismaIntegrationEventPublisher implements IntegrationEventPublisher {
  public async publish(eventName: string, payload: Record<string, unknown>) {
    await prisma.externalSyncLog.create({
      data: {
        integrationName: 'future-app-connector',
        syncType: eventName,
        status: 'PENDING',
        details: payload as Prisma.InputJsonValue
      }
    });
  }
}
