'use client';

import { useMemo } from 'react';

import { publicEnv } from '@/config/public-env';
import { PharmacyCardViewModel } from '@/presentation/store/search-store';

interface Props {
  results: PharmacyCardViewModel[];
}

const encodeMarker = (latitude: number, longitude: number): string => {
  return encodeURIComponent(`${latitude},${longitude}`);
};

export const PharmacyResultsMap = ({ results }: Props) => {
  const staticMapUrl = useMemo(() => {
    if (results.length === 0) {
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

  if (!staticMapUrl) {
    return null;
  }

  return (
    <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <img
        src={staticMapUrl}
        alt="Map with pharmacy markers"
        className="h-[280px] w-full object-cover"
        loading="lazy"
      />
    </section>
  );
};
