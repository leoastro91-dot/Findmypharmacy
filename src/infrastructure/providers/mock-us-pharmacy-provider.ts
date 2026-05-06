import { Coordinates, Pharmacy } from '@/domain/entities/pharmacy';
import { PharmacySearchProvider } from '@/domain/providers/pharmacy-search-provider';
import { ZipGeocodingProvider } from '@/domain/providers/zip-geocoding-provider';
import { prisma } from '@/infrastructure/db/prisma';
import { haversineDistanceMiles } from '@/shared/utils/distance';

const toPharmacy = (row: {
  id: string;
  name: string;
  normalizedName: string;
  addressLine1: string;
  city: string;
  state: string;
  zipCode: string;
  phone: string | null;
  hours: string | null;
  website: string | null;
  sourceReference: string;
  sourceDocumentUrl: string | null;
  location: {
    latitude: number;
    longitude: number;
  } | null;
}): Pharmacy | null => {
  if (!row.location) {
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
};

const withinRadius = (target: Coordinates, pharmacy: Pharmacy, radiusMiles: number): boolean => {
  const distance = haversineDistanceMiles(
    target.latitude,
    target.longitude,
    pharmacy.coordinates.latitude,
    pharmacy.coordinates.longitude
  );

  return distance <= radiusMiles;
};

export class MockUsPharmacyProvider implements PharmacySearchProvider, ZipGeocodingProvider {
  public async geocodeZipCode(zipCode: string): Promise<Coordinates | null> {
    const rows = await prisma.pharmacy.findMany({
      where: { zipCode },
      include: { location: true }
    });

    const points = rows
      .map((item) => item.location)
      .filter((item): item is NonNullable<typeof item> => Boolean(item));

    if (points.length === 0) {
      return null;
    }

    const latitude = points.reduce((acc, item) => acc + item.latitude, 0) / points.length;
    const longitude = points.reduce((acc, item) => acc + item.longitude, 0) / points.length;

    return { latitude, longitude };
  }

  public async searchNearby(coordinates: Coordinates, radiusMiles: number): Promise<Pharmacy[]> {
    const rows = await prisma.pharmacy.findMany({
      include: {
        location: true
      }
    });

    return rows
      .map(toPharmacy)
      .filter((item): item is Pharmacy => Boolean(item))
      .filter((item) => withinRadius(coordinates, item, radiusMiles));
  }

  public async searchByName(name: string, coordinates: Coordinates, radiusMiles: number): Promise<Pharmacy[]> {
    const query = name.trim().toLowerCase();

    const rows = await prisma.pharmacy.findMany({
      where: {
        OR: [
          {
            normalizedName: {
              contains: query
            }
          },
          {
            name: {
              contains: name,
              mode: 'insensitive'
            }
          }
        ]
      },
      include: {
        location: true
      }
    });

    return rows
      .map(toPharmacy)
      .filter((item): item is Pharmacy => Boolean(item))
      .filter((item) => withinRadius(coordinates, item, radiusMiles));
  }

  public async getById(id: string): Promise<Pharmacy | null> {
    const row = await prisma.pharmacy.findUnique({
      where: { id },
      include: {
        location: true
      }
    });

    if (!row) {
      return null;
    }

    return toPharmacy(row);
  }
}
