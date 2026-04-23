import { PlatformSettings } from '@/domain/entities/platform-settings';

export const DEFAULT_PLATFORM_SETTINGS: PlatformSettings = {
  defaultSearchRadiusMiles: 25,
  maxResults: 20,
  enabledSearchTypes: ['zip', 'coords'],
  maxDistanceMiles: 50,
  defaultSortOrder: 'score_desc',
  distanceWeight: 0.6,
  sponsorPriorityWeight: 0.25,
  dataQualityWeight: 0.15,
  sponsorInfluenceRadius: 15,
  sponsoredEnabled: true,
  tieBreakerRule: 'distance_then_quality',
  fieldVisibility: {
    showPhone: true,
    showHours: true,
    showSource: true,
    showSponsoredBadge: true
  },
  embeddedMapBehavior: 'enabled',
  enforceUsGeoValidation: true,
  defaultLanguage: 'en',
  enabledLanguages: ['en', 'es', 'fr', 'pt'],
  integrationParams: {
    externalAppBaseUrl: null,
    authMode: 'none',
    apiVersion: 'v1',
    webhookEnabled: false
  }
};

export const SUPPORTED_LANGUAGES: PlatformSettings['enabledLanguages'] = ['en', 'es', 'fr', 'pt'];
