'use client';

import { FormEvent, useMemo, useState } from 'react';

import { useI18n } from '@/presentation/hooks/use-i18n';

interface DoctorItem {
  id: string;
  npi: string;
  fullName: string;
  firstName: string | null;
  lastName: string | null;
  credential: string | null;
  specialty: string | null;
  addressLine1: string | null;
  city: string | null;
  state: string | null;
  zipCode: string | null;
  phone: string | null;
  distanceMiles: number | null;
  sourceReference: string;
}

interface ApiEnvelope<T> {
  success: boolean;
  data: T | null;
  error: {
    code: string;
    message: string;
  } | null;
}

type SearchMode = 'zip' | 'name';

export default function DoctorsPage() {
  const { translate } = useI18n();

  const [mode, setMode] = useState<SearchMode>('zip');
  const [zip, setZip] = useState('');
  const [radius, setRadius] = useState('10');
  const [name, setName] = useState('');
  const [optionalZip, setOptionalZip] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<DoctorItem[]>([]);

  const canSearch = useMemo(() => {
    if (mode === 'zip') {
      return zip.trim().length === 5;
    }

    return name.trim().length >= 2;
  }, [mode, zip, name]);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setResults([]);

    if (!canSearch) {
      setError(translate('doctors.invalidInput'));
      return;
    }

    setLoading(true);

    try {
      const query = new URLSearchParams();
      query.set('radius', radius || '10');

      if (mode === 'zip') {
        query.set('zip', zip.trim());
      } else {
        query.set('name', name.trim());
        if (optionalZip.trim()) {
          query.set('zip', optionalZip.trim());
        }
      }

      const endpoint = mode === 'zip' ? '/api/v1/doctors/by-zip' : '/api/v1/doctors/by-name';
      const response = await fetch(`${endpoint}?${query.toString()}`, {
        method: 'GET'
      });

      const payload = (await response.json()) as ApiEnvelope<DoctorItem[]>;

      if (!payload.success || !payload.data) {
        const code = payload.error?.code;

        if (code === 'ZIP_NOT_FOUND') {
          setError(translate('doctors.zipcodeNotFound'));
        } else {
          setError(translate('doctors.providerError'));
        }

        return;
      }

      setResults(payload.data);
    } catch {
      setError(translate('doctors.providerError'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="space-y-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <header>
        <h1 className="text-2xl font-bold text-slate-900">{translate('doctors.title')}</h1>
        <p className="mt-2 text-sm text-slate-600">{translate('doctors.subtitle')}</p>
      </header>

      <form className="space-y-4" onSubmit={onSubmit}>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setMode('zip')}
            className={`rounded-lg px-3 py-2 text-sm font-medium ${
              mode === 'zip' ? 'bg-teal-600 text-white' : 'bg-slate-100 text-slate-700'
            }`}
          >
            {translate('doctors.modeZip')}
          </button>
          <button
            type="button"
            onClick={() => setMode('name')}
            className={`rounded-lg px-3 py-2 text-sm font-medium ${
              mode === 'name' ? 'bg-teal-600 text-white' : 'bg-slate-100 text-slate-700'
            }`}
          >
            {translate('doctors.modeName')}
          </button>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {mode === 'zip' ? (
            <label className="block">
              <span className="mb-1 block text-sm font-medium text-slate-700">{translate('doctors.zipLabel')}</span>
              <input
                value={zip}
                onChange={(event) => setZip(event.target.value)}
                placeholder={translate('doctors.zipPlaceholder')}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-200"
              />
            </label>
          ) : (
            <>
              <label className="block md:col-span-2">
                <span className="mb-1 block text-sm font-medium text-slate-700">{translate('doctors.nameLabel')}</span>
                <input
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder={translate('doctors.namePlaceholder')}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-200"
                />
              </label>
              <label className="block">
                <span className="mb-1 block text-sm font-medium text-slate-700">{translate('doctors.optionalZipLabel')}</span>
                <input
                  value={optionalZip}
                  onChange={(event) => setOptionalZip(event.target.value)}
                  placeholder={translate('doctors.zipPlaceholder')}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-200"
                />
              </label>
            </>
          )}

          <label className="block">
            <span className="mb-1 block text-sm font-medium text-slate-700">{translate('doctors.radiusLabel')}</span>
            <input
              value={radius}
              onChange={(event) => setRadius(event.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-200"
              type="number"
              min={1}
              max={50}
            />
          </label>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="rounded-lg bg-teal-600 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-700 disabled:cursor-not-allowed disabled:bg-slate-400"
        >
          {loading ? translate('doctors.searching') : translate('doctors.search')}
        </button>
      </form>

      {error ? <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p> : null}

      {!loading && !error && results.length === 0 ? (
        <p className="text-sm text-slate-500">{translate('doctors.empty')}</p>
      ) : null}

      {results.length > 0 ? (
        <div className="grid gap-3">
          {results.map((doctor) => (
            <article key={doctor.id} className="rounded-lg border border-slate-200 p-4">
              <h3 className="text-base font-semibold text-slate-900">{doctor.fullName}</h3>
              <p className="text-sm text-slate-600">{translate('doctors.npi')}: {doctor.npi}</p>
              <p className="text-sm text-slate-600">{doctor.specialty ?? translate('doctors.notAvailable')}</p>
              <p className="text-sm text-slate-600">
                {[doctor.addressLine1, doctor.city, doctor.state, doctor.zipCode].filter(Boolean).join(', ')}
              </p>
              <p className="text-sm text-slate-600">{doctor.phone ?? translate('doctors.notAvailable')}</p>
              <p className="text-xs text-slate-500">{translate('doctors.source')}: {doctor.sourceReference}</p>
              <p className="text-xs text-slate-500">
                {translate('doctors.distance')}: {' '}
                {doctor.distanceMiles === null
                  ? translate('doctors.notAvailable')
                  : `${doctor.distanceMiles.toFixed(1)} ${translate('doctors.distanceUnit')}`}
              </p>
            </article>
          ))}
        </div>
      ) : null}
    </section>
  );
}
