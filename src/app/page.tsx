'use client';

import Link from 'next/link';

import { useI18n } from '@/presentation/hooks/use-i18n';

export default function HomePage() {
  const { translate } = useI18n();

  return (
    <div className="space-y-8">
      <section className="rounded-2xl bg-gradient-to-r from-teal-800 to-cyan-700 p-8 text-white shadow-lg">
        <h1 className="text-3xl font-bold tracking-tight md:text-4xl">{translate('home.title')}</h1>
        <p className="mt-4 max-w-3xl text-sm text-cyan-50 md:text-base">{translate('home.subtitle')}</p>
        <p className="mt-3 text-sm text-cyan-100">{translate('app.tagline')}</p>
        <div className="mt-6">
          <Link
            href="/find-pharmacy"
            className="inline-flex items-center justify-center rounded-lg bg-slate-900 px-5 py-3 text-sm font-semibold text-white shadow-md transition hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-200"
          >
            {translate('home.cta')}
          </Link>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900">{translate('nav.medications')}</h2>
          <p className="mt-2 text-sm text-slate-600">{translate('home.phase2')}</p>
          <Link href="/medications" className="mt-4 inline-block text-sm font-semibold text-teal-700">
            {translate('future.comingSoon')}
          </Link>
        </article>

        <article className="rounded-xl border border-teal-200 bg-teal-50/40 p-5 shadow-sm">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg font-semibold text-slate-900">{translate('nav.doctors')}</h2>
            <span className="rounded-full bg-teal-100 px-3 py-1 text-xs font-semibold text-teal-800">
              {translate('home.doctorsReady')}
            </span>
          </div>
          <p className="mt-2 text-sm text-slate-600">{translate('home.phase3')}</p>
          <Link href="/doctors" className="mt-4 inline-block text-sm font-semibold text-teal-700">
            {translate('home.doctorsCta')}
          </Link>
        </article>
      </section>
    </div>
  );
}
