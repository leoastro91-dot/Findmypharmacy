'use client';

import { FormEvent, useState } from 'react';

import { useI18n } from '@/presentation/hooks/use-i18n';
import { SEARCH_ERROR_CODES, SearchErrorCode, useSearchStore } from '@/presentation/store/search-store';

const ZIP_REGEX = /^\d{5}$/;
const SEARCH_ERROR_TRANSLATION_KEYS: Record<SearchErrorCode, string> = {
  [SEARCH_ERROR_CODES.invalidZip]: 'search.invalidZip',
  [SEARCH_ERROR_CODES.zipNotFound]: 'search.zipNotFound',
  [SEARCH_ERROR_CODES.searchTypeDisabled]: 'search.searchTypeDisabled',
  [SEARCH_ERROR_CODES.outsideUsGeo]: 'search.outsideUsGeo',
  [SEARCH_ERROR_CODES.geolocationNotSupported]: 'search.geoError',
  [SEARCH_ERROR_CODES.locationPermissionDenied]: 'search.locationPermissionDenied',
  [SEARCH_ERROR_CODES.locationUnavailable]: 'search.locationUnavailable',
  [SEARCH_ERROR_CODES.searchFailed]: 'search.unexpectedError'
};

const normalizeZipInput = (value: string): string => {
  return value.replace(/\D/g, '').slice(0, 5);
};

export const SearchPanel = () => {
  const { translate } = useI18n();
  const [geoLoading, setGeoLoading] = useState(false);
  const queryZip = useSearchStore((state) => state.queryZip);
  const loading = useSearchStore((state) => state.loading);
  const errorCode = useSearchStore((state) => state.errorCode);
  const setQueryZip = useSearchStore((state) => state.setQueryZip);
  const setErrorCode = useSearchStore((state) => state.setErrorCode);
  const searchByZip = useSearchStore((state) => state.searchByZip);
  const searchByCoordinates = useSearchStore((state) => state.searchByCoordinates);

  const onZipSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);
    const submittedZip = String(formData.get('zipCode') ?? '');
    const normalizedZip = normalizeZipInput(submittedZip || queryZip);
    setQueryZip(normalizedZip);

    if (!ZIP_REGEX.test(normalizedZip)) {
      setErrorCode(SEARCH_ERROR_CODES.invalidZip);
      return;
    }

    await searchByZip(normalizedZip);
  };

  const onUseLocation = async () => {
    if (!navigator.geolocation) {
      setErrorCode(SEARCH_ERROR_CODES.geolocationNotSupported);
      return;
    }

    setGeoLoading(true);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        await searchByCoordinates(position.coords.latitude, position.coords.longitude);
        setGeoLoading(false);
      },
      (geoError) => {
        setGeoLoading(false);

        if (geoError.code === geoError.PERMISSION_DENIED) {
          setErrorCode(SEARCH_ERROR_CODES.locationPermissionDenied);
          return;
        }

        setErrorCode(SEARCH_ERROR_CODES.locationUnavailable);
      },
      {
        enableHighAccuracy: true,
        timeout: 10_000
      }
    );
  };

  const errorTranslationKey = errorCode ? SEARCH_ERROR_TRANSLATION_KEYS[errorCode] : null;
  const errorMessage = errorTranslationKey ? translate(errorTranslationKey) : null;

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <form className="flex flex-col gap-3 md:flex-row" onSubmit={onZipSubmit}>
        <label className="flex flex-1 flex-col gap-2 text-sm font-medium text-slate-700" htmlFor="zipCodeInput">
          {translate('search.zipLabel')}
          <input
            id="zipCodeInput"
            name="zipCode"
            value={queryZip}
            onChange={(event) => setQueryZip(normalizeZipInput(event.target.value))}
            placeholder={translate('search.zipPlaceholder')}
            className="h-11 rounded-lg border border-slate-300 px-3 text-slate-900 outline-none ring-offset-2 focus:border-teal-600 focus:ring-2 focus:ring-teal-200"
            maxLength={5}
            inputMode="numeric"
          />
        </label>

        <button
          type="submit"
          disabled={loading}
          className="h-11 rounded-lg bg-teal-700 px-4 text-sm font-semibold text-white transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:bg-slate-400"
        >
          {translate('search.searchButton')}
        </button>

        <button
          type="button"
          disabled={loading || geoLoading}
          onClick={onUseLocation}
          className="h-11 rounded-lg border border-teal-700 px-4 text-sm font-semibold text-teal-700 transition hover:bg-teal-50 disabled:cursor-not-allowed disabled:border-slate-300 disabled:text-slate-400"
        >
          {geoLoading ? translate('search.geolocationLoading') : translate('search.geolocationButton')}
        </button>
      </form>

      {errorMessage ? <p className="mt-3 text-sm text-rose-600">{errorMessage}</p> : null}
      <p className="mt-3 text-xs text-slate-500">{translate('search.fallbackTip')}</p>
    </section>
  );
};
