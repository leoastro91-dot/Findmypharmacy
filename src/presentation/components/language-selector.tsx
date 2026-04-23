'use client';

import { ChangeEvent } from 'react';

import { localeLabels, locales, Locale } from '@/i18n';
import { useI18n } from '@/presentation/hooks/use-i18n';

export const LanguageSelector = () => {
  const { locale, setLocale, translate } = useI18n();

  const onChange = (event: ChangeEvent<HTMLSelectElement>) => {
    setLocale(event.target.value as Locale);
  };

  return (
    <label className="flex items-center gap-2 text-sm text-slate-700" htmlFor="lang-select">
      <span className="font-medium">{translate('nav.language')}</span>
      <select
        id="lang-select"
        value={locale}
        onChange={onChange}
        className="rounded-md border border-slate-300 bg-white px-2 py-1"
      >
        {locales.map((item) => (
          <option key={item} value={item}>
            {localeLabels[item]}
          </option>
        ))}
      </select>
    </label>
  );
};
