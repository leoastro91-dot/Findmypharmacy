import { Coordinates } from '@/domain/entities/pharmacy';

export interface ZipGeocodingProvider {
  geocodeZipCode: (zipCode: string) => Promise<Coordinates | null>;
}
