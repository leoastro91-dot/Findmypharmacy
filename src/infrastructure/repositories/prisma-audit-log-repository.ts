import { AuditLogRepository } from '@/domain/repositories/audit-log-repository';
import { prisma } from '@/infrastructure/db/prisma';

export class PrismaAuditLogRepository implements AuditLogRepository {
  public async create(input: {
    actor: string;
    action: string;
    entityType: string;
    entityId?: string;
    payload?: unknown;
  }) {
    await prisma.auditLog.create({
      data: {
        actor: input.actor,
        action: input.action,
        entityType: input.entityType,
        entityId: input.entityId,
        payload: input.payload as object | undefined
      }
    });
  }

  public async listRecent(limit: number) {
    const rows = await prisma.auditLog.findMany({
      orderBy: { createdAt: 'desc' },
      take: limit
    });

    return rows.map((row) => ({
      id: row.id,
      actor: row.actor,
      action: row.action,
      entityType: row.entityType,
      entityId: row.entityId,
      createdAt: row.createdAt.toISOString(),
      payload: row.payload
    }));
  }
}
