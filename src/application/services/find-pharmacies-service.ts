import {
  PharmacyDetailDto,
  SearchPharmaciesRequestDto,
  SearchPharmaciesResponseDto
} from '@/application/dtos/pharmacy-dtos';
import { toPharmacyResponseDto } from '@/application/mappers/pharmacy-mapper';
import { Coordinates, Pharmacy, PharmacySearchCandidate, RankingConfig } from '@/domain/entities/pharmacy';
import { PlatformSettings } from '@/domain/entities/platform-settings';
import { IntegrationEventPublisher } from '@/domain/events/integration-event-publisher';
import { PharmacySearchProvider } from '@/domain/providers/pharmacy-search-provider';
import { PlatformSettingsRepository } from '@/domain/repositories/platform-settings-repository';
import { SearchCacheRepository } from '@/domain/repositories/search-cache-repository';
import { SponsoredPlacementRepository } from '@/domain/repositories/sponsored-placement-repository';
import { UserSearchRepository } from '@/domain/repositories/user-search-repository';
import { RankingEngine } from '@/domain/services/ranking-engine';
import { ZipGeocoder } from '@/domain/services/zip-geocoder';
import { AppError, APP_ERROR_CODES } from '@/shared/errors/app-error';
import { haversineDistanceMiles } from '@/shared/utils/distance';
import { normalizeZip } from '@/shared/utils/normalization';

interface Dependencies {
  provider: PharmacySearchProvider;
  platformSettingsRepository: PlatformSettingsRepository;
  sponsoredRepository: SponsoredPlacementRepository;
  cacheRepository: SearchCacheRepository;
  userSearchRepository: UserSearchRepository;
  eventPublisher: IntegrationEventPublisher;
  rankingEngine: RankingEngine;
  zipGeocoder: ZipGeocoder;
}

interface CacheKeyInput {
  queryType: SearchPharmaciesRequestDto['queryType'];
  zipCode?: string;
  latitude: number;
  longitude: number;
  radiusMiles: number;
  name?: string;
}

const CACHE_TTL_MINUTES = 10;
const SEARCH_COORDINATE_PRECISION = 3;
const SEARCH_RADIUS_PRECISION = 0;
const DATA_QUALITY_FIELDS = 3;

const DEFAULT_NAME_SEARCH_CENTER = {
  latitude: 39.8283,
  longitude: -98.5795
} as const;

const US_BOUNDS = {
  minLatitude: 24.396308,
  maxLatitude: 49.384358,
  minLongitude: -124.848974,
  maxLongitude: -66.885444
} as const;

const getDataQualityScore = (input: {
  phone: string | null;
  hours: string | null;
  website: string | null;
}): number => {
  const points = [input.phone, input.hours, input.website].filter(Boolean).length;
  return points / DATA_QUALITY_FIELDS;
};

const toCacheKey = (input: CacheKeyInput): string => {
  return [
    input.queryType,
    input.zipCode ?? '-',
    input.latitude.toFixed(SEARCH_COORDINATE_PRECISION),
    input.longitude.toFixed(SEARCH_COORDINATE_PRECISION),
    input.radiusMiles.toFixed(SEARCH_RADIUS_PRECISION),
    input.name?.toLowerCase().trim() ?? '-'
  ].join(':');
};

const isWithinUsBounds = (latitude: number, longitude: number): boolean => {
  return (
    latitude >= US_BOUNDS.minLatitude &&
    latitude <= US_BOUNDS.maxLatitude &&
    longitude >= US_BOUNDS.minLongitude &&
    longitude <= US_BOUNDS.maxLongitude
  );
};

export class FindPharmaciesService {
  constructor(private readonly deps: Dependencies) {}

  public async search(input: SearchPharmaciesRequestDto): Promise<SearchPharmaciesResponseDto> {
    const settings = await this.deps.platformSettingsRepository.getSettings();
    this.assertSearchTypeEnabled(input.queryType, settings);

    const coordinates = await this.resolveSearchCoordinates(input);
    this.assertCoordinatesAreAllowed(input.queryType, coordinates, settings);

    const effectiveRadius = this.resolveSearchRadius(input, settings);
    const cacheKey = toCacheKey({
      queryType: input.queryType,
      zipCode: input.zipCode,
      latitude: coordinates.latitude,
      longitude: coordinates.longitude,
      radiusMiles: effectiveRadius
    });

    const cached = await this.deps.cacheRepository.getByKey<PharmacySearchCandidate[]>(cacheKey);
    if (cached) {
      return this.toSearchResponse(input, coordinates, cached.slice(0, settings.maxResults), settings);
    }

    let pharmacies: Pharmacy[];
    try {
      pharmacies = await this.deps.provider.searchNearby(coordinates, effectiveRadius);
    } catch (error) {
      throw new AppError(APP_ERROR_CODES.providerError, error instanceof Error ? error.message : 'Provider failure');
    }
    const ranked = await this.rankPharmacies(pharmacies, coordinates, settings);

    await this.persistSearchResult(cacheKey, input, coordinates, ranked, settings);

    return this.toSearchResponse(input, coordinates, ranked, settings);
  }

  public async searchByName(input: {
    name: string;
    zipCode?: string;
    radiusMiles?: number;
  }): Promise<SearchPharmaciesResponseDto> {
    const settings = await this.deps.platformSettingsRepository.getSettings();

    const normalizedName = input.name.trim();
    const normalizedZip = input.zipCode ? normalizeZip(input.zipCode) : undefined;
    const queryType: SearchPharmaciesRequestDto['queryType'] = normalizedZip ? 'zip' : 'coords';

    const coordinates = normalizedZip
      ? await this.resolveSearchCoordinates({
          queryType: 'zip',
          zipCode: normalizedZip
        })
      : DEFAULT_NAME_SEARCH_CENTER;

    this.assertCoordinatesAreAllowed(queryType, coordinates, settings);

    const effectiveRadius = this.resolveSearchRadius(
      {
        queryType,
        zipCode: normalizedZip,
        coordinates,
        radiusMiles: input.radiusMiles
      },
      settings
    );

    const cacheKey = toCacheKey({
      queryType,
      zipCode: normalizedZip,
      latitude: coordinates.latitude,
      longitude: coordinates.longitude,
      radiusMiles: effectiveRadius,
      name: normalizedName
    });

    const cached = await this.deps.cacheRepository.getByKey<PharmacySearchCandidate[]>(cacheKey);
    if (cached) {
      return this.toSearchResponse(
        {
          queryType,
          zipCode: normalizedZip,
          coordinates,
          radiusMiles: effectiveRadius
        },
        coordinates,
        cached.slice(0, settings.maxResults),
        settings
      );
    }

    let pharmacies: Pharmacy[];
    try {
      pharmacies = await this.deps.provider.searchByName(normalizedName, coordinates, effectiveRadius);
    } catch (error) {
      throw new AppError(APP_ERROR_CODES.providerError, error instanceof Error ? error.message : 'Provider failure');
    }
    const ranked = await this.rankPharmacies(pharmacies, coordinates, settings);

    await this.persistSearchResult(
      cacheKey,
      {
        queryType,
        zipCode: normalizedZip,
        coordinates,
        radiusMiles: effectiveRadius
      },
      coordinates,
      ranked,
      settings
    );

    return this.toSearchResponse(
      {
        queryType,
        zipCode: normalizedZip,
        coordinates,
        radiusMiles: effectiveRadius
      },
      coordinates,
      ranked,
      settings
    );
  }

  public async getDetail(id: string): Promise<PharmacyDetailDto | null> {
    const [pharmacy, sponsoredMap, settings] = await Promise.all([
      this.deps.provider.getById(id),
      this.deps.sponsoredRepository.getSponsoredMap(),
      this.deps.platformSettingsRepository.getSettings()
    ]);

    if (!pharmacy) {
      return null;
    }

    const sponsored = sponsoredMap.get(id);

    return {
      id: pharmacy.id,
      placeId: pharmacy.id,
      name: pharmacy.name,
      address: `${pharmacy.addressLine1}, ${pharmacy.city}, ${pharmacy.state} ${pharmacy.zipCode}`,
      addressLine1: pharmacy.addressLine1,
      city: pharmacy.city,
      state: pharmacy.state,
      zipCode: pharmacy.zipCode,
      latitude: pharmacy.coordinates.latitude,
      longitude: pharmacy.coordinates.longitude,
      phone: settings.fieldVisibility.showPhone ? pharmacy.phone : null,
      openingHours: settings.fieldVisibility.showHours ? pharmacy.hours : null,
      website: pharmacy.website,
      isSponsored: settings.sponsoredEnabled ? Boolean(sponsored?.active) : false,
      source: settings.fieldVisibility.showSource ? pharmacy.sourceReference : '',
      sourceDocumentUrl: pharmacy.sourceDocumentUrl
    };
  }

  private assertSearchTypeEnabled(
    queryType: SearchPharmaciesRequestDto['queryType'],
    settings: PlatformSettings
  ): void {
    if (!settings.enabledSearchTypes.includes(queryType)) {
      throw new AppError(APP_ERROR_CODES.searchTypeDisabled);
    }
  }

  private async resolveSearchCoordinates(input: SearchPharmaciesRequestDto): Promise<Coordinates> {
    if (input.queryType === 'zip') {
      const coordinates = await this.deps.zipGeocoder.resolve(normalizeZip(input.zipCode ?? ''));

      if (!coordinates) {
        throw new AppError(APP_ERROR_CODES.zipNotFound);
      }

      return coordinates;
    }

    if (!input.coordinates) {
      throw new AppError(APP_ERROR_CODES.invalidInput, 'Coordinates are required for coordinate searches.');
    }

    return input.coordinates;
  }

  private assertCoordinatesAreAllowed(
    queryType: SearchPharmaciesRequestDto['queryType'],
    coordinates: Coordinates,
    settings: PlatformSettings
  ): void {
    if (
      settings.enforceUsGeoValidation &&
      queryType === 'coords' &&
      !isWithinUsBounds(coordinates.latitude, coordinates.longitude)
    ) {
      throw new AppError(APP_ERROR_CODES.outsideUsGeo);
    }
  }

  private resolveSearchRadius(input: SearchPharmaciesRequestDto, settings: PlatformSettings): number {
    return Math.min(input.radiusMiles ?? settings.defaultSearchRadiusMiles, settings.maxDistanceMiles);
  }

  private toRankingConfig(settings: PlatformSettings): RankingConfig {
    return {
      distanceWeight: settings.distanceWeight,
      sponsorPriorityWeight: settings.sponsorPriorityWeight,
      dataQualityWeight: settings.dataQualityWeight,
      sponsorInfluenceRadius: settings.sponsorInfluenceRadius
    };
  }

  private async rankPharmacies(
    pharmacies: Pharmacy[],
    coordinates: Coordinates,
    settings: PlatformSettings
  ): Promise<PharmacySearchCandidate[]> {
    const sponsoredMap = await this.deps.sponsoredRepository.getSponsoredMap();

    const rankedCandidates = pharmacies.map((pharmacy) =>
      this.toRankedCandidate({
        pharmacy,
        coordinates,
        settings,
        sponsorEntry: sponsoredMap.get(pharmacy.id)
      })
    );

    return this.deps.rankingEngine
      .sort(rankedCandidates, {
        defaultSortOrder: settings.defaultSortOrder,
        tieBreakerRule: settings.tieBreakerRule
      })
      .slice(0, settings.maxResults);
  }

  private toRankedCandidate(input: {
    pharmacy: Pharmacy;
    coordinates: Coordinates;
    settings: PlatformSettings;
    sponsorEntry?: {
      active: boolean;
      priorityScore: number;
    };
  }): PharmacySearchCandidate {
    const distanceMiles = haversineDistanceMiles(
      input.coordinates.latitude,
      input.coordinates.longitude,
      input.pharmacy.coordinates.latitude,
      input.pharmacy.coordinates.longitude
    );

    const sponsorPriority =
      input.settings.sponsoredEnabled && input.sponsorEntry?.active ? input.sponsorEntry.priorityScore : 0;
    const dataQualityScore = getDataQualityScore({
      phone: input.pharmacy.phone,
      hours: input.pharmacy.hours,
      website: input.pharmacy.website
    });

    const score = this.deps.rankingEngine.calculateScore({
      distanceMiles,
      sponsorPriority,
      dataQualityScore,
      config: this.toRankingConfig(input.settings)
    });

    return {
      ...input.pharmacy,
      distanceMiles,
      distanceScore: score.distanceScore,
      sponsorPriorityScore: score.sponsorPriorityScore,
      dataQualityScore,
      finalScore: score.finalScore,
      sponsored: input.settings.sponsoredEnabled ? Boolean(input.sponsorEntry?.active) : false
    };
  }

  private async persistSearchResult(
    cacheKey: string,
    input: SearchPharmaciesRequestDto,
    coordinates: Coordinates,
    ranked: PharmacySearchCandidate[],
    settings: PlatformSettings
  ): Promise<void> {
    await Promise.all([
      this.deps.cacheRepository.save(cacheKey, ranked, CACHE_TTL_MINUTES),
      this.deps.userSearchRepository.saveSearch({
        searchType: input.queryType === 'zip' ? 'ZIP' : 'GEOLOCATION',
        zipCode: input.zipCode,
        latitude: coordinates.latitude,
        longitude: coordinates.longitude,
        resultCount: ranked.length
      }),
      this.deps.eventPublisher.publish('PHARMACY_SEARCH_EXECUTED', {
        queryType: input.queryType,
        resultCount: ranked.length,
        zipCode: input.zipCode ?? null,
        settingsSnapshot: {
          defaultSearchRadiusMiles: settings.defaultSearchRadiusMiles,
          maxResults: settings.maxResults,
          sponsoredEnabled: settings.sponsoredEnabled
        }
      })
    ]);
  }

  private toSearchResponse(
    input: SearchPharmaciesRequestDto,
    coordinates: Coordinates,
    ranked: PharmacySearchCandidate[],
    settings: PlatformSettings
  ): SearchPharmaciesResponseDto {
    return {
      queryType: input.queryType,
      zipCode: input.zipCode,
      coordinates,
      results: ranked.map((item) =>
        toPharmacyResponseDto(item, {
          fieldVisibility: settings.fieldVisibility,
          embeddedMapBehavior: settings.embeddedMapBehavior
        })
      )
    };
  }
}


