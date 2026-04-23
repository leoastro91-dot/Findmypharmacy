import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { Locale } from '@/i18n';

interface LanguageState {
  locale: Locale;
  setLocale: (locale: Locale) => void;
}

export const useLanguageStore = create<LanguageState>()(
  persist(
    (set) => ({
      locale: 'en',
      setLocale: (locale) => set({ locale })
    }),
    {
      name: 'fmp-language'
    }
  )
);
