'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';

import { useI18n } from '@/presentation/hooks/use-i18n';

interface PharmacyDetail {
  id: string;
  placeId: string;
  name: string;
  address: string;
  addressLine1: string;
  city: string;
  state: string;
  zipCode: string;
  latitude: number;
  longitude: number;
  phone: string | null;
  openingHours: string | null;
  website: string | null;
  isSponsored: boolean;
  source: string;
  sourceDocumentUrl: string | null;
}

export default function PharmacyDetailPage() {
  const params = useParams<{ id: string }>();
  const [detail, setDetail] = useState<PharmacyDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const { translate } = useI18n();

  useEffect(() => {
    const load = async () => {
      const response = await fetch(`/api/v1/pharmacies/${params.id}`);
      const payload = (await response.json()) as {
        success: boolean;
        data: PharmacyDetail | null;
      };

      setDetail(payload.data);
      setLoading(false);
    };

    if (params.id) {
      void load();
    }
  }, [params.id]);

  if (loading) {
    return <p className="text-sm text-slate-600">{translate('common.loading')}</p>;
  }

  if (!detail) {
    return <p className="text-sm text-rose-600">{translate('common.error')}</p>;
  }

  return (
    <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <h1 className="text-2xl font-bold text-slate-900">{detail.name}</h1>
      <p className="text-sm text-slate-700">
        {detail.addressLine1}, {detail.city}, {detail.state} {detail.zipCode}
      </p>
      <p className="text-sm text-slate-700">
        {translate('pharmacyDetail.coordinates')}: {detail.latitude}, {detail.longitude}
      </p>
      <p className="text-sm text-slate-700">
        {translate('pharmacyDetail.phone')}: {detail.phone ?? '-'}
      </p>
      <p className="text-sm text-slate-700">
        {translate('pharmacyDetail.hours')}: {detail.openingHours ?? '-'}
      </p>
      <p className="text-sm text-slate-700">
        {translate('pharmacyDetail.source')}: {detail.source}
      </p>
      {detail.website ? (
        <a className="text-sm font-semibold text-teal-700" href={detail.website} target="_blank" rel="noreferrer">
          {translate('pharmacyDetail.website')}
        </a>
      ) : null}
      <a
        className="inline-block rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700"
        href={`https://www.google.com/maps?q=${detail.latitude},${detail.longitude}`}
        target="_blank"
        rel="noreferrer"
      >
        {translate('search.openMap')}
      </a>
      <div>
        <Link href="/find-pharmacy" className="text-sm font-semibold text-teal-700">
          {translate('pharmacyDetail.back')}
        </Link>
      </div>
    </div>
  );
}
