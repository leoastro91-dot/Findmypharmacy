import { Coordinates, Pharmacy } from '@/domain/entities/pharmacy';
import { PharmacySearchProvider } from '@/domain/providers/pharmacy-search-provider';
import { ZipGeocodingProvider } from '@/domain/providers/zip-geocoding-provider';

export class ResilientPharmacyProvider implements PharmacySearchProvider, ZipGeocodingProvider {
  constructor(
    private readonly primary: PharmacySearchProvider & ZipGeocodingProvider,
    private readonly fallback: PharmacySearchProvider & ZipGeocodingProvider
  ) {}

  public async geocodeZipCode(zipCode: string): Promise<Coordinates | null> {
    try {
      const primaryResult = await this.primary.geocodeZipCode(zipCode);
      if (primaryResult) {
        return primaryResult;
      }
    } catch {
      // fallback provider handles degraded mode when primary geocoding fails
    }

    return this.fallback.geocodeZipCode(zipCode);
  }

  public async searchNearby(coordinates: Coordinates, radiusMiles: number): Promise<Pharmacy[]> {
    try {
      return await this.primary.searchNearby(coordinates, radiusMiles);
    } catch {
      return this.fallback.searchNearby(coordinates, radiusMiles);
    }
  }

  public async searchByName(name: string, coordinates: Coordinates, radiusMiles: number): Promise<Pharmacy[]> {
    try {
      return await this.primary.searchByName(name, coordinates, radiusMiles);
    } catch {
      return this.fallback.searchByName(name, coordinates, radiusMiles);
    }
  }

  public async getById(id: string): Promise<Pharmacy | null> {
    try {
      const primaryResult = await this.primary.getById(id);
      if (primaryResult) {
        return primaryResult;
      }
    } catch {
      // fallback provider handles degraded mode when primary detail lookup fails
    }

    return this.fallback.getById(id);
  }
}
