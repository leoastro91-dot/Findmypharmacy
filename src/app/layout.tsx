import type { Metadata } from 'next';

import '@/app/globals.css';
import { env } from '@/config/env';
import { AppShell } from '@/presentation/components/app-shell';

export const metadata: Metadata = {
  title: env.APP_NAME,
  description: 'Find nearby pharmacies in the United States by ZIP code or geolocation.'
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang={env.DEFAULT_LOCALE}>
      <body>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
