'use client';

import { useEffect, useMemo, useState } from 'react';

import { publicEnv } from '@/config/public-env';
import { useI18n } from '@/presentation/hooks/use-i18n';
import { PharmacyCardViewModel } from '@/presentation/store/search-store';

interface Props {
  results: PharmacyCardViewModel[];
}

const encodeMarker = (latitude: number, longitude: number): string => {
  return encodeURIComponent(`${latitude},${longitude}`);
};

const hasUsableGoogleKey = (key: string): boolean => {
  const normalized = key.trim().toLowerCase();

  if (!normalized) {
    return false;
  }

  if (normalized.includes('replace_me')) {
    return false;
  }

  if (normalized.startsWith('demo_')) {
    return false;
  }

  return true;
};

const buildOpenStreetMapEmbedUrl = (results: PharmacyCardViewModel[]): string | null => {
  if (results.length === 0) {
    return null;
  }

  const firstResult = results[0];
  if (!firstResult) {
    return null;
  }

  const latitudes = results.map((item) => item.latitude);
  const longitudes = results.map((item) => item.longitude);

  const minLatitude = Math.min(...latitudes);
  const maxLatitude = Math.max(...latitudes);
  const minLongitude = Math.min(...longitudes);
  const maxLongitude = Math.max(...longitudes);

  const latitudePadding = Math.max((maxLatitude - minLatitude) * 0.25, 0.01);
  const longitudePadding = Math.max((maxLongitude - minLongitude) * 0.25, 0.01);

  const left = minLongitude - longitudePadding;
  const right = maxLongitude + longitudePadding;
  const top = maxLatitude + latitudePadding;
  const bottom = minLatitude - latitudePadding;

  const params = new URLSearchParams({
    bbox: `${left},${bottom},${right},${top}`,
    layer: 'mapnik',
    marker: `${firstResult.latitude},${firstResult.longitude}`
  });

  return `https://www.openstreetmap.org/export/embed.html?${params.toString()}`;
};

export const PharmacyResultsMap = ({ results }: Props) => {
  const { translate } = useI18n();
  const [staticMapFailed, setStaticMapFailed] = useState(false);

  useEffect(() => {
    setStaticMapFailed(false);
  }, [results]);

  const staticMapUrl = useMemo(() => {
    if (results.length === 0 || !hasUsableGoogleKey(publicEnv.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY)) {
      return null;
    }

    const limitedMarkers = results.slice(0, 10).map((item) => `markers=${encodeMarker(item.latitude, item.longitude)}`);
    const mapParams = [
      'size=1200x460',
      'scale=2',
      'maptype=roadmap',
      ...limitedMarkers,
      `key=${encodeURIComponent(publicEnv.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY)}`
    ];

    return `https://maps.googleapis.com/maps/api/staticmap?${mapParams.join('&')}`;
  }, [results]);

  const openStreetMapUrl = useMemo(() => buildOpenStreetMapEmbedUrl(results), [results]);

  if (!staticMapUrl && !openStreetMapUrl) {
    return null;
  }

  return (
    <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      {staticMapUrl && !staticMapFailed ? (
        <img
          src={staticMapUrl}
          alt={translate('search.mapAlt')}
          className="h-[280px] w-full object-cover"
          loading="lazy"
          onError={() => setStaticMapFailed(true)}
        />
      ) : (
        <iframe
          title={translate('search.mapAlt')}
          src={openStreetMapUrl ?? undefined}
          className="h-[280px] w-full border-0"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
      )}
    </section>
  );
};
