export interface AuditLogRepository {
  create: (input: {
    actor: string;
    action: string;
    entityType: string;
    entityId?: string;
    payload?: unknown;
  }) => Promise<void>;
  listRecent: (limit: number) => Promise<
    Array<{
      id: string;
      actor: string;
      action: string;
      entityType: string;
      entityId: string | null;
      createdAt: string;
      payload: unknown;
    }>
  >;
}
