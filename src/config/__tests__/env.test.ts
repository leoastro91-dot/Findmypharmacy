import { describe, expect, it } from 'vitest';

import { parseServerEnv } from '@/config/env';

const buildValidEnv = () => ({
  NODE_ENV: 'test',
  APP_NAME: 'FindMyPharmacy',
  APP_URL: 'http://localhost:3000',
  DATABASE_URL: 'postgresql://postgres:postgres@localhost:5432/findmypharmacy',
  DIRECT_URL: 'postgresql://postgres:postgres@localhost:5432/findmypharmacy',
  GOOGLE_MAPS_SERVER_API_KEY: 'server-key',
  NEXT_PUBLIC_GOOGLE_MAPS_API_KEY: 'public-key',
  PHARMACY_PROVIDER: 'google',
  PHARMACY_WEBHOOK_URL: 'https://example.com/webhook',
  PHARMACY_WEBHOOK_API_KEY: 'webhook-key',
  PHARMACY_WEBHOOK_TIMEOUT_MS: '15000',
  API_KEYS: 'key_prod_abc123,key_staging_xyz789',
  NPPES_BASE_URL: 'https://npiregistry.cms.hhs.gov/api/',
  NPPES_MAX_RESULTS: '50',
  OPENAI_API_KEY: 'openai-key',
  GEMINI_API_KEY: 'gemini-key',
  OPENAI_MODEL: 'gpt-4.1-mini',
  GEMINI_MODEL: 'gemini-1.5-flash',
  LLM_PROVIDER: 'openai',
  ADMIN_EMAIL: 'admin@findmypharmacy.local',
  ADMIN_PASSWORD: 'admin12345',
  ADMIN_SESSION_SECRET: 'super_secret_for_admin_session',
  ALLOWED_ORIGINS: 'http://localhost:3000',
  DEFAULT_LOCALE: 'en',
  SUPPORTED_LOCALES: 'en,es,fr,pt',
  SEARCH_DEFAULT_RADIUS_MILES: '25'
});

describe('parseServerEnv', () => {
  it('parses a valid environment', () => {
    const parsed = parseServerEnv(buildValidEnv());

    expect(parsed.APP_NAME).toBe('FindMyPharmacy');
    expect(parsed.SUPPORTED_LOCALES).toEqual(['en', 'es', 'fr', 'pt']);
    expect(parsed.API_KEYS).toEqual(['key_prod_abc123', 'key_staging_xyz789']);
  });

  it('fails when required variables are missing', () => {
    expect(() => parseServerEnv({})).toThrowError('Invalid environment configuration');
  });

  it('requires webhook url when pharmacy provider is webhook', () => {
    const invalidEnv = {
      ...buildValidEnv(),
      PHARMACY_PROVIDER: 'webhook',
      PHARMACY_WEBHOOK_URL: undefined
    };

    expect(() => parseServerEnv(invalidEnv)).toThrowError('Invalid environment configuration');
  });
});
