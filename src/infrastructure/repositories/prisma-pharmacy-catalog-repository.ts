import { PharmacyCatalogRepository } from '@/domain/repositories/pharmacy-catalog-repository';
import { prisma } from '@/infrastructure/db/prisma';

export class PrismaPharmacyCatalogRepository implements PharmacyCatalogRepository {
  public async listForAdmin() {
    const rows = await prisma.pharmacy.findMany({
      include: {
        sponsoredPlacement: true
      },
      orderBy: [{ state: 'asc' }, { city: 'asc' }, { name: 'asc' }]
    });

    return rows.map((row) => ({
      id: row.id,
      name: row.name,
      city: row.city,
      state: row.state,
      zipCode: row.zipCode,
      sponsored: row.sponsoredPlacement?.active ?? false,
      priorityScore: row.sponsoredPlacement?.priorityScore ?? 0
    }));
  }
}
