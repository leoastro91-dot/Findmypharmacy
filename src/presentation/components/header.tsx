'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { LanguageSelector } from '@/presentation/components/language-selector';
import { useI18n } from '@/presentation/hooks/use-i18n';

const NAV_ITEMS = [
  { href: '/', key: 'nav.home' },
  { href: '/find-pharmacy', key: 'nav.findPharmacy' },
  { href: '/medications', key: 'nav.medications' },
  { href: '/doctors', key: 'nav.doctors' },
  { href: '/admin', key: 'nav.admin' }
] as const;

export const Header = () => {
  const pathname = usePathname();
  const { translate } = useI18n();

  return (
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-3">
        <Link href="/" className="text-lg font-bold tracking-tight text-teal-800">
          {translate('app.name')}
        </Link>

        <nav className="flex flex-wrap items-center gap-2">
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href;

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-md px-3 py-2 text-sm font-medium transition ${
                  active
                    ? 'bg-teal-700 text-white'
                    : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                {translate(item.key)}
              </Link>
            );
          })}
        </nav>

        <LanguageSelector />
      </div>
    </header>
  );
};
