import { Coordinates } from '@/domain/entities/pharmacy';
import { ZipGeocodingProvider } from '@/domain/providers/zip-geocoding-provider';

interface ZipFallbackResponse {
  places?: Array<{
    latitude?: string;
    longitude?: string;
  }>;
}

const FALLBACK_ZIP_ENDPOINT = 'https://api.zippopotam.us/us';

const parseCoordinate = (value: unknown): number | null => {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return value;
  }

  if (typeof value === 'string') {
    const parsed = Number(value);
    if (Number.isFinite(parsed)) {
      return parsed;
    }
  }

  return null;
};

export class ZipGeocoder {
  constructor(private readonly provider: ZipGeocodingProvider) {}

  public async resolve(zipCode: string): Promise<Coordinates | null> {
    try {
      const providerResult = await this.provider.geocodeZipCode(zipCode);
      if (providerResult) {
        return providerResult;
      }
    } catch {
      // Falls back to public ZIP geocoding service when provider geocoding fails.
    }

    return this.resolveWithPublicZipFallback(zipCode);
  }

  private async resolveWithPublicZipFallback(zipCode: string): Promise<Coordinates | null> {
    const response = await fetch(`${FALLBACK_ZIP_ENDPOINT}/${encodeURIComponent(zipCode)}`, {
      method: 'GET'
    });

    if (!response.ok) {
      return null;
    }

    const payload = (await response.json()) as ZipFallbackResponse;
    const place = payload.places?.[0];

    const latitude = parseCoordinate(place?.latitude);
    const longitude = parseCoordinate(place?.longitude);

    if (latitude === null || longitude === null) {
      return null;
    }

    return {
      latitude,
      longitude
    };
  }
}
