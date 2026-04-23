'use client';

import { useI18n } from '@/presentation/hooks/use-i18n';

export default function DoctorsPage() {
  const { translate } = useI18n();

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <h1 className="text-2xl font-bold text-slate-900">{translate('nav.doctors')}</h1>
      <p className="mt-2 text-lg font-semibold text-teal-700">{translate('future.comingSoon')}</p>
      <p className="mt-3 text-sm text-slate-600">{translate('future.doctorsDescription')}</p>
    </section>
  );
}
