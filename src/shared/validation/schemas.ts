import { z } from 'zod';

import { DEFAULT_MAX_SEARCH_RADIUS_MILES, SUPPORTED_LOCALE_VALUES } from '@/config/constants';

const SEARCH_TYPES = ['zip', 'coords'] as const;
const SORT_ORDERS = ['score_desc', 'distance_asc'] as const;
const TIE_BREAKER_RULES = ['distance_then_quality', 'quality_then_distance'] as const;
const MAP_BEHAVIORS = ['enabled', 'disabled', 'lazy'] as const;
const INTEGRATION_AUTH_MODES = ['none', 'api_key', 'token'] as const;
const WEIGHT_SUM_TOLERANCE = 0.0001;
const CONNECTOR_MAX_RADIUS_MILES = 50;

const includesLocale = (enabledLanguages: readonly string[], language: string): boolean => {
  return enabledLanguages.includes(language);
};

const hasValidWeightSum = (weights: {
  distanceWeight: number;
  sponsorPriorityWeight: number;
  dataQualityWeight: number;
}): boolean => {
  const total = weights.distanceWeight + weights.sponsorPriorityWeight + weights.dataQualityWeight;
  return Math.abs(total - 1) <= WEIGHT_SUM_TOLERANCE;
};

export const zipCodeSchema = z
  .string()
  .trim()
  .regex(/^\d{5}$/, 'Invalid U.S. ZIP code.');

const radiusMilesSchema = z
  .number()
  .positive()
  .max(DEFAULT_MAX_SEARCH_RADIUS_MILES)
  .optional();

const connectorRadiusSchema = z.coerce.number().min(0.1).max(CONNECTOR_MAX_RADIUS_MILES).optional();

export const pharmacySearchByZipSchema = z.object({
  zipCode: zipCodeSchema,
  radiusMiles: radiusMilesSchema
});

export const pharmacySearchByLocationSchema = z.object({
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  radiusMiles: radiusMilesSchema
});

export const pharmacySearchInputSchema = z
  .object({
    queryType: z.enum(SEARCH_TYPES),
    zipCode: z.string().optional(),
    latitude: z.number().optional(),
    longitude: z.number().optional(),
    radiusMiles: radiusMilesSchema
  })
  .superRefine((value, context) => {
    if (value.queryType === 'zip') {
      const zipValidation = zipCodeSchema.safeParse(value.zipCode);
      if (!zipValidation.success) {
        context.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Invalid U.S. ZIP code.',
          path: ['zipCode']
        });
      }
    }

    if (value.queryType === 'coords') {
      const hasCoordinates = typeof value.latitude === 'number' && typeof value.longitude === 'number';
      if (!hasCoordinates) {
        context.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Latitude and longitude are required for coordinate search.',
          path: ['latitude']
        });
      }
    }
  });

export const pharmacyByZipQuerySchema = z.object({
  zip: zipCodeSchema,
  radius: connectorRadiusSchema
});

export const pharmacyByNameQuerySchema = z.object({
  name: z.string().trim().min(2),
  zip: zipCodeSchema.optional(),
  radius: connectorRadiusSchema
});

export const doctorByZipQuerySchema = z.object({
  zip: zipCodeSchema,
  radius: connectorRadiusSchema
});

export const doctorByNameQuerySchema = z.object({
  name: z.string().trim().min(2),
  zip: zipCodeSchema.optional(),
  radius: connectorRadiusSchema
});

export const adminLoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1)
});

export const rankingConfigSchema = z.object({
  distanceWeight: z.number().min(0).max(1),
  sponsorPriorityWeight: z.number().min(0).max(1),
  dataQualityWeight: z.number().min(0).max(1),
  sponsorInfluenceRadius: z.number().min(1).max(100)
});

export const sponsoredUpdateSchema = z.object({
  active: z.boolean(),
  priorityScore: z.number().min(0).max(1)
});

export const platformSettingsSchema = z
  .object({
    defaultSearchRadiusMiles: z.number().min(1).max(100),
    maxResults: z.number().int().min(1).max(100),
    enabledSearchTypes: z.array(z.enum(SEARCH_TYPES)).min(1),
    maxDistanceMiles: z.number().min(1).max(250),
    defaultSortOrder: z.enum(SORT_ORDERS),
    distanceWeight: z.number().min(0).max(1),
    sponsorPriorityWeight: z.number().min(0).max(1),
    dataQualityWeight: z.number().min(0).max(1),
    sponsorInfluenceRadius: z.number().min(1).max(100),
    sponsoredEnabled: z.boolean(),
    tieBreakerRule: z.enum(TIE_BREAKER_RULES),
    fieldVisibility: z.object({
      showPhone: z.boolean(),
      showHours: z.boolean(),
      showSource: z.boolean(),
      showSponsoredBadge: z.boolean()
    }),
    embeddedMapBehavior: z.enum(MAP_BEHAVIORS),
    enforceUsGeoValidation: z.boolean(),
    defaultLanguage: z.enum(SUPPORTED_LOCALE_VALUES),
    enabledLanguages: z.array(z.enum(SUPPORTED_LOCALE_VALUES)).min(1),
    integrationParams: z.object({
      externalAppBaseUrl: z.string().url().nullable(),
      authMode: z.enum(INTEGRATION_AUTH_MODES),
      apiVersion: z.string().min(1),
      webhookEnabled: z.boolean()
    })
  })
  .superRefine((value, context) => {
    if (!hasValidWeightSum(value)) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Ranking weights must sum to 1.',
        path: ['distanceWeight']
      });
    }

    if (!includesLocale(value.enabledLanguages, value.defaultLanguage)) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Default language must be part of enabled languages.',
        path: ['defaultLanguage']
      });
    }
  });
