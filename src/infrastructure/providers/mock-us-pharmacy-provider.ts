import { Pharmacy, Coordinates } from '@/domain/entities/pharmacy';
import { PharmacySearchProvider } from '@/domain/providers/pharmacy-search-provider';
import { haversineDistanceMiles } from '@/shared/utils/distance';
import { prisma } from '@/infrastructure/db/prisma';

export class MockUsPharmacyProvider implements PharmacySearchProvider {
  public async searchNearby(coordinates: Coordinates, radiusMiles: number): Promise<Pharmacy[]> {
    const rows = await prisma.pharmacy.findMany({
      include: {
        location: true
      }
    });

    return rows
      .filter((row) => {
        if (!row.location) {
          return false;
        }

        const distance = haversineDistanceMiles(
          coordinates.latitude,
          coordinates.longitude,
          row.location.latitude,
          row.location.longitude
        );

        return distance <= radiusMiles;
      })
      .map((row) => {
        if (!row.location) {
          throw new Error('Location missing for pharmacy');
        }

        return {
          id: row.id,
          name: row.name,
          normalizedName: row.normalizedName,
          addressLine1: row.addressLine1,
          city: row.city,
          state: row.state,
          zipCode: row.zipCode,
          phone: row.phone,
          hours: row.hours,
          website: row.website,
          sourceReference: row.sourceReference,
          sourceDocumentUrl: row.sourceDocumentUrl,
          coordinates: {
            latitude: row.location.latitude,
            longitude: row.location.longitude
          }
        };
      });
  }

  public async getById(id: string): Promise<Pharmacy | null> {
    const row = await prisma.pharmacy.findUnique({
      where: { id },
      include: {
        location: true
      }
    });

    if (!row || !row.location) {
      return null;
    }

    return {
      id: row.id,
      name: row.name,
      normalizedName: row.normalizedName,
      addressLine1: row.addressLine1,
      city: row.city,
      state: row.state,
      zipCode: row.zipCode,
      phone: row.phone,
      hours: row.hours,
      website: row.website,
      sourceReference: row.sourceReference,
      sourceDocumentUrl: row.sourceDocumentUrl,
      coordinates: {
        latitude: row.location.latitude,
        longitude: row.location.longitude
      }
    };
  }
}
