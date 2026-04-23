import { UserSearchRepository } from '@/domain/repositories/user-search-repository';
import { prisma } from '@/infrastructure/db/prisma';

export class PrismaUserSearchRepository implements UserSearchRepository {
  public async saveSearch(input: {
    searchType: 'ZIP' | 'GEOLOCATION';
    zipCode?: string;
    latitude?: number;
    longitude?: number;
    resultCount: number;
  }) {
    await prisma.userSearch.create({
      data: {
        searchType: input.searchType,
        zipCode: input.zipCode,
        latitude: input.latitude,
        longitude: input.longitude,
        resultCount: input.resultCount
      }
    });
  }
}
