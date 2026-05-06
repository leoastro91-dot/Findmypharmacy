import { Prisma } from '@prisma/client';

import { SearchCacheRepository } from '@/domain/repositories/search-cache-repository';
import { prisma } from '@/infrastructure/db/prisma';

export class PrismaSearchCacheRepository implements SearchCacheRepository {
  public async getByKey<T>(cacheKey: string): Promise<T | null> {
    const row = await prisma.searchResultCache.findUnique({ where: { cacheKey } });
    if (!row || row.expiresAt < new Date()) {
      return null;
    }

    return row.payload as T;
  }

  public async save<T>(cacheKey: string, payload: T, ttlMinutes: number) {
    const expiresAt = new Date(Date.now() + ttlMinutes * 60_000);

    await prisma.searchResultCache.upsert({
      where: { cacheKey },
      create: {
        cacheKey,
        payload: payload as unknown as Prisma.InputJsonValue,
        expiresAt
      },
      update: {
        payload: payload as unknown as Prisma.InputJsonValue,
        expiresAt
      }
    });
  }
}
