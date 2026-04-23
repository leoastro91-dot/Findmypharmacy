'use client';

import { PharmacyCard } from '@/presentation/components/pharmacy-card';
import { PharmacyResultsMap } from '@/presentation/components/pharmacy-results-map';
import { useI18n } from '@/presentation/hooks/use-i18n';
import { useSearchStore } from '@/presentation/store/search-store';

export const PharmacyResults = () => {
  const { translate } = useI18n();
  const loading = useSearchStore((state) => state.loading);
  const results = useSearchStore((state) => state.results);

  return (
    <section className="mt-6">
      <h2 className="mb-4 text-xl font-semibold text-slate-900">{translate('search.resultsTitle')}</h2>

      {loading ? (
        <div className="grid gap-3">
          {[1, 2, 3].map((item) => (
            <div key={item} className="h-28 animate-pulse rounded-xl bg-slate-200" />
          ))}
          <p className="text-sm text-slate-500">{translate('search.loading')}</p>
        </div>
      ) : null}

      {!loading && results.length === 0 ? (
        <p className="rounded-xl border border-dashed border-slate-300 bg-white p-6 text-sm text-slate-600">
          {translate('search.noResults')}
        </p>
      ) : null}

      {!loading && results.length > 0 ? (
        <div className="grid gap-4">
          <PharmacyResultsMap results={results} />
          {results.map((pharmacy) => (
            <PharmacyCard key={pharmacy.id} pharmacy={pharmacy} />
          ))}
        </div>
      ) : null}
    </section>
  );
};
