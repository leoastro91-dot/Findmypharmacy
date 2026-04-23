'use client';

import { useI18n } from '@/presentation/hooks/use-i18n';
import { PharmacyCardViewModel } from '@/presentation/store/search-store';

interface Props {
  pharmacy: PharmacyCardViewModel;
}

export const PharmacyCard = ({ pharmacy }: Props) => {
  const { translate } = useI18n();

  return (
    <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-3 flex items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold text-slate-900">{pharmacy.name}</h3>
          <p className="text-sm text-slate-600">{pharmacy.address}</p>
        </div>

        {pharmacy.isSponsored ? (
          <span className="rounded-full bg-amber-100 px-2 py-1 text-xs font-semibold text-amber-800">
            {translate('search.sponsored')}
          </span>
        ) : null}
      </div>

      <div className="grid gap-2 text-sm text-slate-700 md:grid-cols-2">
        <p>
          {translate('search.distance')}: {pharmacy.distanceMiles} {translate('search.distanceUnit')}
        </p>
        <p>{pharmacy.phone ?? '-'}</p>
        <p>{pharmacy.openingHours ?? '-'}</p>
        <p>
          {translate('search.source')}: {pharmacy.source}
        </p>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <a
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
          href={pharmacy.detailUrl}
        >
          {translate('search.detail')}
        </a>

        {pharmacy.openingMapsUrl ? (
          <a
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
            href={pharmacy.openingMapsUrl}
            target="_blank"
            rel="noreferrer"
          >
            {translate('search.openMap')}
          </a>
        ) : null}

        {pharmacy.contactUrl ? (
          <a
            className="rounded-lg bg-teal-700 px-3 py-2 text-sm font-medium text-white hover:bg-teal-800"
            href={pharmacy.contactUrl}
            target={pharmacy.contactUrl.startsWith('http') ? '_blank' : undefined}
            rel={pharmacy.contactUrl.startsWith('http') ? 'noreferrer' : undefined}
          >
            {translate('search.contact')}
          </a>
        ) : null}
      </div>
    </article>
  );
};
