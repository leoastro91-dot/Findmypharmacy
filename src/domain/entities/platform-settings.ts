export type SearchMode = 'zip' | 'coords';
export type DefaultSortOrder = 'score_desc' | 'distance_asc';
export type TieBreakerRule = 'distance_then_quality' | 'quality_then_distance';
export type EmbeddedMapBehavior = 'enabled' | 'disabled' | 'lazy';

export interface FieldVisibilitySettings {
  showPhone: boolean;
  showHours: boolean;
  showSource: boolean;
  showSponsoredBadge: boolean;
}

export interface IntegrationParams {
  externalAppBaseUrl: string | null;
  authMode: 'none' | 'api_key' | 'token';
  apiVersion: string;
  webhookEnabled: boolean;
}

export interface PlatformSettings {
  defaultSearchRadiusMiles: number;
  maxResults: number;
  enabledSearchTypes: SearchMode[];
  maxDistanceMiles: number;
  defaultSortOrder: DefaultSortOrder;
  distanceWeight: number;
  sponsorPriorityWeight: number;
  dataQualityWeight: number;
  sponsorInfluenceRadius: number;
  sponsoredEnabled: boolean;
  tieBreakerRule: TieBreakerRule;
  fieldVisibility: FieldVisibilitySettings;
  embeddedMapBehavior: EmbeddedMapBehavior;
  enforceUsGeoValidation: boolean;
  defaultLanguage: 'en' | 'es' | 'fr' | 'pt';
  enabledLanguages: Array<'en' | 'es' | 'fr' | 'pt'>;
  integrationParams: IntegrationParams;
}
