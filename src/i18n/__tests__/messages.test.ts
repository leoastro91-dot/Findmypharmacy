import { describe, expect, it } from 'vitest';

import { locales, t } from '@/i18n';

describe('i18n', () => {
  it('supports all required locales', () => {
    expect(locales).toEqual(['en', 'es', 'fr', 'pt']);
  });

  it('returns translated labels', () => {
    expect(t('en', 'nav.findPharmacy')).toBe('Find Pharmacy');
    expect(t('es', 'nav.findPharmacy')).toBe('Buscar farmacia');
  });
});
