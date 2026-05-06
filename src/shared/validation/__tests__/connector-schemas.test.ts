import { describe, expect, it } from 'vitest';

import {
  doctorByNameQuerySchema,
  doctorByZipQuerySchema,
  pharmacyByNameQuerySchema,
  pharmacyByZipQuerySchema
} from '@/shared/validation/schemas';

describe('connector query schemas', () => {
  it('validates pharmacy by zip query', () => {
    const result = pharmacyByZipQuerySchema.safeParse({
      zip: '10001',
      radius: '10'
    });

    expect(result.success).toBe(true);
  });

  it('rejects invalid pharmacy by name query', () => {
    const result = pharmacyByNameQuerySchema.safeParse({
      name: 'A'
    });

    expect(result.success).toBe(false);
  });

  it('validates doctor by zip query', () => {
    const result = doctorByZipQuerySchema.safeParse({
      zip: '10001',
      radius: '5'
    });

    expect(result.success).toBe(true);
  });

  it('validates doctor by name query with optional zip', () => {
    const result = doctorByNameQuerySchema.safeParse({
      name: 'John Smith',
      zip: '10001',
      radius: '10'
    });

    expect(result.success).toBe(true);
  });
});
