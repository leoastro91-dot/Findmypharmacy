import {
  SearchDoctorsByNameRequestDto,
  SearchDoctorsByZipRequestDto,
  SearchDoctorsResponseDto
} from '@/application/dtos/doctor-dtos';
import { DoctorSearchResult } from '@/domain/entities/doctor';
import { DoctorRegistryProvider } from '@/domain/providers/doctor-registry-provider';
import { SearchCacheRepository } from '@/domain/repositories/search-cache-repository';
import { ZipGeocoder } from '@/domain/services/zip-geocoder';
import { haversineDistanceMiles } from '@/shared/utils/distance';
import { normalizeZip } from '@/shared/utils/normalization';

interface Dependencies {
  doctorProvider: DoctorRegistryProvider;
  cacheRepository: SearchCacheRepository;
  zipGeocoder: ZipGeocoder;
}

const DEFAULT_RADIUS_MILES = 10;
const MAX_RADIUS_MILES = 50;
const DOCTOR_CACHE_TTL_MINUTES = 24 * 60;

const toCacheKey = (parts: Array<string | number | undefined>): string => {
  return parts
    .filter((value) => value !== undefined)
    .map((value) => String(value))
    .join(':');
};

const sortByDistance = (items: DoctorSearchResult[]): DoctorSearchResult[] => {
  return [...items].sort((a, b) => {
    if (a.distanceMiles === null && b.distanceMiles === null) {
      return 0;
    }

    if (a.distanceMiles === null) {
      return 1;
    }

    if (b.distanceMiles === null) {
      return -1;
    }

    return a.distanceMiles - b.distanceMiles;
  });
};

const mapWithoutDistance = (
  providers: Awaited<ReturnType<DoctorRegistryProvider['searchByZip']>>
): DoctorSearchResult[] => {
  return providers.map((item) => ({
    id: item.id,
    npi: item.npi,
    fullName: item.fullName,
    firstName: item.firstName,
    lastName: item.lastName,
    credential: item.credential,
    specialty: item.specialty,
    addressLine1: item.addressLine1,
    city: item.city,
    state: item.state,
    zipCode: item.zipCode,
    phone: item.phone,
    distanceMiles: null,
    sourceReference: item.sourceReference
  }));
};

export class FindDoctorsService {
  constructor(private readonly deps: Dependencies) {}

  public async searchByZip(input: SearchDoctorsByZipRequestDto): Promise<SearchDoctorsResponseDto> {
    const zipCode = normalizeZip(input.zipCode);
    const radiusMiles = this.resolveRadius(input.radiusMiles);
    const cacheKey = toCacheKey(['doctor', 'zip', zipCode, radiusMiles]);

    const cached = await this.deps.cacheRepository.getByKey<DoctorSearchResult[]>(cacheKey);
    if (cached) {
      return {
        queryType: 'zip',
        zipCode,
        results: cached
      };
    }

    const providers = await this.deps.doctorProvider.searchByZip(zipCode, 50);
    const center = await this.deps.zipGeocoder.resolve(zipCode);

    let results: DoctorSearchResult[];

    if (!center) {
      results = mapWithoutDistance(providers);
    } else {
      const mapped = await this.attachDistance(providers, center.latitude, center.longitude);
      results = sortByDistance(mapped).filter((item) => item.distanceMiles === null || item.distanceMiles <= radiusMiles);
    }

    await this.deps.cacheRepository.save(cacheKey, results, DOCTOR_CACHE_TTL_MINUTES);

    return {
      queryType: 'zip',
      zipCode,
      results
    };
  }

  public async searchByName(input: SearchDoctorsByNameRequestDto): Promise<SearchDoctorsResponseDto> {
    const normalizedName = input.name.trim();
    const normalizedZip = input.zipCode ? normalizeZip(input.zipCode) : undefined;
    const radiusMiles = this.resolveRadius(input.radiusMiles);

    const cacheKey = toCacheKey(['doctor', 'name', normalizedName.toLowerCase(), normalizedZip, radiusMiles]);
    const cached = await this.deps.cacheRepository.getByKey<DoctorSearchResult[]>(cacheKey);

    if (cached) {
      return {
        queryType: 'name',
        name: normalizedName,
        zipCode: normalizedZip,
        results: cached
      };
    }

    const providers = await this.deps.doctorProvider.searchByName(normalizedName, normalizedZip, 50);

    let results: DoctorSearchResult[];
    if (normalizedZip) {
      const center = await this.deps.zipGeocoder.resolve(normalizedZip);

      if (!center) {
        results = mapWithoutDistance(providers);
      } else {
        const mapped = await this.attachDistance(providers, center.latitude, center.longitude);
        results = sortByDistance(mapped).filter((item) => item.distanceMiles === null || item.distanceMiles <= radiusMiles);
      }
    } else {
      results = mapWithoutDistance(providers);
    }

    await this.deps.cacheRepository.save(cacheKey, results, DOCTOR_CACHE_TTL_MINUTES);

    return {
      queryType: 'name',
      name: normalizedName,
      zipCode: normalizedZip,
      results
    };
  }

  private resolveRadius(radiusMiles?: number): number {
    if (!radiusMiles || Number.isNaN(radiusMiles)) {
      return DEFAULT_RADIUS_MILES;
    }

    return Math.max(0.1, Math.min(radiusMiles, MAX_RADIUS_MILES));
  }

  private async attachDistance(
    providers: Awaited<ReturnType<DoctorRegistryProvider['searchByZip']>>,
    centerLatitude: number,
    centerLongitude: number
  ): Promise<DoctorSearchResult[]> {
    const uniqueZips = Array.from(
      new Set(providers.map((item) => item.zipCode).filter((item): item is string => Boolean(item)))
    );

    const zipCoordinates = new Map<string, { latitude: number; longitude: number } | null>();

    await Promise.all(
      uniqueZips.map(async (zipCode) => {
        const resolved = await this.deps.zipGeocoder.resolve(zipCode);
        zipCoordinates.set(zipCode, resolved);
      })
    );

    return providers.map((item) => {
      const coords = item.zipCode ? zipCoordinates.get(item.zipCode) : null;

      const distanceMiles =
        coords && typeof coords.latitude === 'number' && typeof coords.longitude === 'number'
          ? haversineDistanceMiles(centerLatitude, centerLongitude, coords.latitude, coords.longitude)
          : null;

      return {
        id: item.id,
        npi: item.npi,
        fullName: item.fullName,
        firstName: item.firstName,
        lastName: item.lastName,
        credential: item.credential,
        specialty: item.specialty,
        addressLine1: item.addressLine1,
        city: item.city,
        state: item.state,
        zipCode: item.zipCode,
        phone: item.phone,
        distanceMiles,
        sourceReference: item.sourceReference
      } as DoctorSearchResult;
    });
  }
}
