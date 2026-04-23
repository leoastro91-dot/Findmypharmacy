import { en } from '@/i18n/locales/en';
import { es } from '@/i18n/locales/es';
import { fr } from '@/i18n/locales/fr';
import { pt } from '@/i18n/locales/pt';

export const locales = ['en', 'es', 'fr', 'pt'] as const;
export type Locale = (typeof locales)[number];

export const localeLabels: Record<Locale, string> = {
  en: 'English',
  es: 'Español',
  fr: 'Français',
  pt: 'Português'
};

export const messages = {
  en,
  es,
  fr,
  pt
} as const;

export type MessageTree = (typeof messages)['en'];

const getPathValue = (obj: unknown, path: string): string => {
  const value = path.split('.').reduce<unknown>((acc, key) => {
    if (typeof acc === 'object' && acc !== null && key in acc) {
      return (acc as Record<string, unknown>)[key];
    }
    return undefined;
  }, obj);

  return typeof value === 'string' ? value : path;
};

export const t = (locale: Locale, key: string): string => {
  const localizedValue = getPathValue(messages[locale], key);
  if (localizedValue !== key) {
    return localizedValue;
  }

  return getPathValue(messages.en, key);
};
