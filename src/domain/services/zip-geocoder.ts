import { Coordinates } from '@/domain/entities/pharmacy';
import { ZipGeocodingProvider } from '@/domain/providers/zip-geocoding-provider';

export class ZipGeocoder {
  constructor(private readonly provider: ZipGeocodingProvider) {}

  public async resolve(zipCode: string): Promise<Coordinates | null> {
    return this.provider.geocodeZipCode(zipCode);
  }
}
