'use client';

import { Header } from '@/presentation/components/header';

interface Props {
  children: React.ReactNode;
}

export const AppShell = ({ children }: Props) => {
  return (
    <>
      <Header />
      <main className="mx-auto w-full max-w-6xl px-4 py-8">{children}</main>
    </>
  );
};
