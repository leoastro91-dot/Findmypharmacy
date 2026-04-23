import { AdminConfigService } from '@/application/services/admin-config-service';
import { FindPharmaciesService } from '@/application/services/find-pharmacies-service';
import { RankingEngine } from '@/domain/services/ranking-engine';
import { ZipGeocoder } from '@/domain/services/zip-geocoder';
import { prisma } from '@/infrastructure/db/prisma';
import { PrismaIntegrationEventPublisher } from '@/infrastructure/integration/prisma-integration-event-publisher';
import { GoogleMapsProvider } from '@/infrastructure/providers/google-maps-provider';
import { PrismaAuditLogRepository } from '@/infrastructure/repositories/prisma-audit-log-repository';
import { PrismaPharmacyCatalogRepository } from '@/infrastructure/repositories/prisma-pharmacy-catalog-repository';
import { PrismaPlatformSettingsRepository } from '@/infrastructure/repositories/prisma-platform-settings-repository';
import { PrismaRankingConfigRepository } from '@/infrastructure/repositories/prisma-ranking-config-repository';
import { PrismaSearchCacheRepository } from '@/infrastructure/repositories/prisma-search-cache-repository';
import { PrismaSponsoredPlacementRepository } from '@/infrastructure/repositories/prisma-sponsored-placement-repository';
import { PrismaUserSearchRepository } from '@/infrastructure/repositories/prisma-user-search-repository';

interface ServiceContainer {
  findPharmaciesService: FindPharmaciesService;
  adminConfigService: AdminConfigService;
}

const buildServiceContainer = (): ServiceContainer => {
  // Ensure Prisma client module is initialized once at container bootstrap time.
  void prisma;

  const provider = new GoogleMapsProvider();
  const rankingConfigRepository = new PrismaRankingConfigRepository();
  const platformSettingsRepository = new PrismaPlatformSettingsRepository();
  const sponsoredRepository = new PrismaSponsoredPlacementRepository();
  const cacheRepository = new PrismaSearchCacheRepository();
  const userSearchRepository = new PrismaUserSearchRepository();
  const auditLogRepository = new PrismaAuditLogRepository();
  const pharmacyCatalogRepository = new PrismaPharmacyCatalogRepository();
  const eventPublisher = new PrismaIntegrationEventPublisher();

  const rankingEngine = new RankingEngine();
  const zipGeocoder = new ZipGeocoder(provider);

  const findPharmaciesService = new FindPharmaciesService({
    provider,
    platformSettingsRepository,
    sponsoredRepository,
    cacheRepository,
    userSearchRepository,
    eventPublisher,
    rankingEngine,
    zipGeocoder
  });

  const adminConfigService = new AdminConfigService({
    rankingConfigRepository,
    platformSettingsRepository,
    sponsoredPlacementRepository: sponsoredRepository,
    auditLogRepository,
    pharmacyProvider: provider,
    pharmacyCatalogRepository
  });

  return {
    findPharmaciesService,
    adminConfigService
  };
};

const serviceContainer = buildServiceContainer();

export const { findPharmaciesService, adminConfigService } = serviceContainer;
