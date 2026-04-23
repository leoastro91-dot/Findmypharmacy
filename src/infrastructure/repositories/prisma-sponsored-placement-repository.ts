import {
  SponsoredPlacement,
  SponsoredPlacementRepository
} from '@/domain/repositories/sponsored-placement-repository';
import { prisma } from '@/infrastructure/db/prisma';

export class PrismaSponsoredPlacementRepository implements SponsoredPlacementRepository {
  public async getSponsoredMap(): Promise<Map<string, SponsoredPlacement>> {
    const rows = await prisma.sponsoredPlacement.findMany();
    return new Map(
      rows.map((row) => [
        row.pharmacyId,
        {
          pharmacyId: row.pharmacyId,
          active: row.active,
          priorityScore: row.priorityScore
        }
      ])
    );
  }

  public async upsertSponsored(
    pharmacyId: string,
    active: boolean,
    priorityScore: number,
    actor: string
  ): Promise<SponsoredPlacement> {
    const row = await prisma.sponsoredPlacement.upsert({
      where: { pharmacyId },
      create: {
        pharmacyId,
        active,
        priorityScore,
        updatedBy: actor
      },
      update: {
        active,
        priorityScore,
        updatedBy: actor
      }
    });

    return {
      pharmacyId: row.pharmacyId,
      active: row.active,
      priorityScore: row.priorityScore
    };
  }
}
