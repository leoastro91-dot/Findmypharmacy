'use client';

import { useMemo } from 'react';

import { Locale, t } from '@/i18n';
import { useLanguageStore } from '@/presentation/store/language-store';

interface UseI18nResult {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  translate: (key: string) => string;
}

export const useI18n = (): UseI18nResult => {
  const locale = useLanguageStore((state) => state.locale);
  const setLocale = useLanguageStore((state) => state.setLocale);

  const translate = useMemo(() => {
    return (key: string) => t(locale, key);
  }, [locale]);

  return {
    locale,
    setLocale,
    translate
  };
};
