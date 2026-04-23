import { RankingConfigRepository } from '@/domain/repositories/ranking-config-repository';
import { prisma } from '@/infrastructure/db/prisma';

export class PrismaRankingConfigRepository implements RankingConfigRepository {
  public async getActiveConfig() {
    const row = await prisma.rankingConfig.upsert({
      where: { id: 'default' },
      create: {
        id: 'default',
        distanceWeight: 0.6,
        sponsorPriorityWeight: 0.25,
        dataQualityWeight: 0.15,
        sponsorInfluenceRadius: 15
      },
      update: {}
    });

    return {
      distanceWeight: row.distanceWeight,
      sponsorPriorityWeight: row.sponsorPriorityWeight,
      dataQualityWeight: row.dataQualityWeight,
      sponsorInfluenceRadius: row.sponsorInfluenceRadius
    };
  }

  public async updateConfig(config: {
    distanceWeight: number;
    sponsorPriorityWeight: number;
    dataQualityWeight: number;
    sponsorInfluenceRadius: number;
  }, actor: string) {
    const row = await prisma.rankingConfig.upsert({
      where: { id: 'default' },
      create: {
        id: 'default',
        ...config,
        updatedBy: actor
      },
      update: {
        ...config,
        updatedBy: actor
      }
    });

    return {
      distanceWeight: row.distanceWeight,
      sponsorPriorityWeight: row.sponsorPriorityWeight,
      dataQualityWeight: row.dataQualityWeight,
      sponsorInfluenceRadius: row.sponsorInfluenceRadius
    };
  }
}
