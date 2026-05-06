import { AdminConfigService } from '@/application/services/admin-config-service';
import { FindDoctorsService } from '@/application/services/find-doctors-service';
import { FindPharmaciesService } from '@/application/services/find-pharmacies-service';
import { env } from '@/config/env';
import { DoctorRegistryProvider } from '@/domain/providers/doctor-registry-provider';
import { PharmacySearchProvider } from '@/domain/providers/pharmacy-search-provider';
import { ZipGeocodingProvider } from '@/domain/providers/zip-geocoding-provider';
import { RankingEngine } from '@/domain/services/ranking-engine';
import { ZipGeocoder } from '@/domain/services/zip-geocoder';
import { prisma } from '@/infrastructure/db/prisma';
import { PrismaIntegrationEventPublisher } from '@/infrastructure/integration/prisma-integration-event-publisher';
import { GoogleMapsProvider } from '@/infrastructure/providers/google-maps-provider';
import { MockUsPharmacyProvider } from '@/infrastructure/providers/mock-us-pharmacy-provider';
import { NominatimPharmacyProvider } from '@/infrastructure/providers/nominatim-pharmacy-provider';
import { NppesDoctorProvider } from '@/infrastructure/providers/nppes-doctor-provider';
import { ResilientPharmacyProvider } from '@/infrastructure/providers/resilient-pharmacy-provider';
import { WebhookPharmacyProvider } from '@/infrastructure/providers/webhook-pharmacy-provider';
import { PrismaAuditLogRepository } from '@/infrastructure/repositories/prisma-audit-log-repository';
import { PrismaPharmacyCatalogRepository } from '@/infrastructure/repositories/prisma-pharmacy-catalog-repository';
import { PrismaPlatformSettingsRepository } from '@/infrastructure/repositories/prisma-platform-settings-repository';
import { PrismaRankingConfigRepository } from '@/infrastructure/repositories/prisma-ranking-config-repository';
import { PrismaSearchCacheRepository } from '@/infrastructure/repositories/prisma-search-cache-repository';
import { PrismaSponsoredPlacementRepository } from '@/infrastructure/repositories/prisma-sponsored-placement-repository';
import { PrismaUserSearchRepository } from '@/infrastructure/repositories/prisma-user-search-repository';

interface ServiceContainer {
  findPharmaciesService: FindPharmaciesService;
  findDoctorsService: FindDoctorsService;
  adminConfigService: AdminConfigService;
}

const buildPharmacyProvider = (): PharmacySearchProvider & ZipGeocodingProvider => {
  const mockProvider = new MockUsPharmacyProvider();
  const nominatimProvider = new NominatimPharmacyProvider();

  if (env.PHARMACY_PROVIDER === 'mock') {
    return new ResilientPharmacyProvider(nominatimProvider, mockProvider);
  }

  const primaryProvider =
    env.PHARMACY_PROVIDER === 'webhook' ? new WebhookPharmacyProvider() : new GoogleMapsProvider();

  return new ResilientPharmacyProvider(primaryProvider, new ResilientPharmacyProvider(nominatimProvider, mockProvider));
};

const buildDoctorProvider = (): DoctorRegistryProvider => {
  return new NppesDoctorProvider();
};

const buildServiceContainer = (): ServiceContainer => {
  // Ensure Prisma client module is initialized once at container bootstrap time.
  void prisma;

  const pharmacyProvider = buildPharmacyProvider();
  const doctorProvider = buildDoctorProvider();

  const rankingConfigRepository = new PrismaRankingConfigRepository();
  const platformSettingsRepository = new PrismaPlatformSettingsRepository();
  const sponsoredRepository = new PrismaSponsoredPlacementRepository();
  const cacheRepository = new PrismaSearchCacheRepository();
  const userSearchRepository = new PrismaUserSearchRepository();
  const auditLogRepository = new PrismaAuditLogRepository();
  const pharmacyCatalogRepository = new PrismaPharmacyCatalogRepository();
  const eventPublisher = new PrismaIntegrationEventPublisher();

  const rankingEngine = new RankingEngine();
  const zipGeocoder = new ZipGeocoder(pharmacyProvider);

  const findPharmaciesService = new FindPharmaciesService({
    provider: pharmacyProvider,
    platformSettingsRepository,
    sponsoredRepository,
    cacheRepository,
    userSearchRepository,
    eventPublisher,
    rankingEngine,
    zipGeocoder
  });

  const findDoctorsService = new FindDoctorsService({
    doctorProvider,
    cacheRepository,
    zipGeocoder
  });

  const adminConfigService = new AdminConfigService({
    rankingConfigRepository,
    platformSettingsRepository,
    sponsoredPlacementRepository: sponsoredRepository,
    auditLogRepository,
    pharmacyProvider,
    pharmacyCatalogRepository
  });

  return {
    findPharmaciesService,
    findDoctorsService,
    adminConfigService
  };
};

const serviceContainer = buildServiceContainer();

export const { findPharmaciesService, findDoctorsService, adminConfigService } = serviceContainer;
