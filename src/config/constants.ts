export const SUPPORTED_LOCALE_VALUES = ['en', 'es', 'fr', 'pt'] as const;

export type SupportedLocale = (typeof SUPPORTED_LOCALE_VALUES)[number];

export const DEFAULT_SEARCH_RADIUS_MILES = 25;
export const DEFAULT_MAX_SEARCH_RADIUS_MILES = 100;
export const METERS_PER_MILE = 1609.34;
