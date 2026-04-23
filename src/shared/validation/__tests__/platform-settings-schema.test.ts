import { describe, expect, it } from 'vitest';

import { platformSettingsSchema } from '@/shared/validation/schemas';

describe('platformSettingsSchema', () => {
  it('validates a complete settings payload', () => {
    const parsed = platformSettingsSchema.safeParse({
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
      enabledLanguages: ['en', 'es'],
      integrationParams: {
        externalAppBaseUrl: null,
        authMode: 'none',
        apiVersion: 'v1',
        webhookEnabled: false
      }
    });

    expect(parsed.success).toBe(true);
  });

  it('rejects invalid ranking weight sums', () => {
    const parsed = platformSettingsSchema.safeParse({
      defaultSearchRadiusMiles: 25,
      maxResults: 20,
      enabledSearchTypes: ['zip'],
      maxDistanceMiles: 50,
      defaultSortOrder: 'score_desc',
      distanceWeight: 0.6,
      sponsorPriorityWeight: 0.2,
      dataQualityWeight: 0.1,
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
      enabledLanguages: ['en', 'es'],
      integrationParams: {
        externalAppBaseUrl: null,
        authMode: 'none',
        apiVersion: 'v1',
        webhookEnabled: false
      }
    });

    expect(parsed.success).toBe(false);
  });
});
