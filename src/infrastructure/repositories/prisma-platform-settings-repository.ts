import { PlatformSettings as PrismaPlatformSettings, Prisma } from '@prisma/client';

import { PlatformSettings } from '@/domain/entities/platform-settings';
import { PlatformSettingsRepository } from '@/domain/repositories/platform-settings-repository';
import { prisma } from '@/infrastructure/db/prisma';
import { DEFAULT_PLATFORM_SETTINGS } from '@/shared/settings/default-platform-settings';

const isIntegrationParams = (value: unknown): value is PlatformSettings['integrationParams'] => {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return false;
  }

  const candidate = value as Record<string, unknown>;

  return (
    ('externalAppBaseUrl' in candidate) &&
    ('authMode' in candidate) &&
    ('apiVersion' in candidate) &&
    ('webhookEnabled' in candidate)
  );
};

const mapRowToSettings = (
  row: PrismaPlatformSettings & { integrationParams: Prisma.JsonValue | null }
): PlatformSettings => {
  const integration = isIntegrationParams(row.integrationParams)
    ? row.integrationParams
    : DEFAULT_PLATFORM_SETTINGS.integrationParams;

  return {
    defaultSearchRadiusMiles: row.defaultSearchRadiusMiles,
    maxResults: row.maxResults,
    enabledSearchTypes: row.enabledSearchTypes,
    maxDistanceMiles: row.maxDistanceMiles,
    defaultSortOrder: row.defaultSortOrder,
    distanceWeight: row.distanceWeight,
    sponsorPriorityWeight: row.sponsorPriorityWeight,
    dataQualityWeight: row.dataQualityWeight,
    sponsorInfluenceRadius: row.sponsorInfluenceRadius,
    sponsoredEnabled: row.sponsoredEnabled,
    tieBreakerRule: row.tieBreakerRule,
    fieldVisibility: {
      showPhone: row.showPhone,
      showHours: row.showHours,
      showSource: row.showSource,
      showSponsoredBadge: row.showSponsoredBadge
    },
    embeddedMapBehavior: row.embeddedMapBehavior,
    enforceUsGeoValidation: row.enforceUsGeoValidation,
    defaultLanguage: row.defaultLanguage as PlatformSettings['defaultLanguage'],
    enabledLanguages: row.enabledLanguages as PlatformSettings['enabledLanguages'],
    integrationParams: integration
  };
};

const toPrismaCreateInput = (settings: PlatformSettings, updatedBy: string) => ({
  id: 'default',
  defaultSearchRadiusMiles: settings.defaultSearchRadiusMiles,
  maxResults: settings.maxResults,
  enabledSearchTypes: settings.enabledSearchTypes,
  maxDistanceMiles: settings.maxDistanceMiles,
  defaultSortOrder: settings.defaultSortOrder,
  distanceWeight: settings.distanceWeight,
  sponsorPriorityWeight: settings.sponsorPriorityWeight,
  dataQualityWeight: settings.dataQualityWeight,
  sponsorInfluenceRadius: settings.sponsorInfluenceRadius,
  sponsoredEnabled: settings.sponsoredEnabled,
  tieBreakerRule: settings.tieBreakerRule,
  showPhone: settings.fieldVisibility.showPhone,
  showHours: settings.fieldVisibility.showHours,
  showSource: settings.fieldVisibility.showSource,
  showSponsoredBadge: settings.fieldVisibility.showSponsoredBadge,
  embeddedMapBehavior: settings.embeddedMapBehavior,
  enforceUsGeoValidation: settings.enforceUsGeoValidation,
  defaultLanguage: settings.defaultLanguage,
  enabledLanguages: settings.enabledLanguages,
  integrationParams: settings.integrationParams as unknown as Prisma.InputJsonValue,
  updatedBy
});

const toPrismaUpdateInput = (settings: PlatformSettings, updatedBy: string) => ({
  defaultSearchRadiusMiles: settings.defaultSearchRadiusMiles,
  maxResults: settings.maxResults,
  enabledSearchTypes: settings.enabledSearchTypes,
  maxDistanceMiles: settings.maxDistanceMiles,
  defaultSortOrder: settings.defaultSortOrder,
  distanceWeight: settings.distanceWeight,
  sponsorPriorityWeight: settings.sponsorPriorityWeight,
  dataQualityWeight: settings.dataQualityWeight,
  sponsorInfluenceRadius: settings.sponsorInfluenceRadius,
  sponsoredEnabled: settings.sponsoredEnabled,
  tieBreakerRule: settings.tieBreakerRule,
  showPhone: settings.fieldVisibility.showPhone,
  showHours: settings.fieldVisibility.showHours,
  showSource: settings.fieldVisibility.showSource,
  showSponsoredBadge: settings.fieldVisibility.showSponsoredBadge,
  embeddedMapBehavior: settings.embeddedMapBehavior,
  enforceUsGeoValidation: settings.enforceUsGeoValidation,
  defaultLanguage: settings.defaultLanguage,
  enabledLanguages: settings.enabledLanguages,
  integrationParams: settings.integrationParams as unknown as Prisma.InputJsonValue,
  updatedBy
});

export class PrismaPlatformSettingsRepository implements PlatformSettingsRepository {
  public async getSettings(): Promise<PlatformSettings> {
    const row = await prisma.platformSettings.upsert({
      where: { id: 'default' },
      create: toPrismaCreateInput(DEFAULT_PLATFORM_SETTINGS, 'system'),
      update: {}
    });

    return mapRowToSettings(row);
  }

  public async updateSettings(settings: PlatformSettings, actor: string): Promise<PlatformSettings> {
    const row = await prisma.platformSettings.upsert({
      where: { id: 'default' },
      create: toPrismaCreateInput(settings, actor),
      update: toPrismaUpdateInput(settings, actor)
    });

    return mapRowToSettings(row);
  }
}
