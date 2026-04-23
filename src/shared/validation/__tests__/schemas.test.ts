import { describe, expect, it } from 'vitest';

import {
  pharmacySearchByLocationSchema,
  pharmacySearchByZipSchema,
  pharmacySearchInputSchema,
  zipCodeSchema
} from '@/shared/validation/schemas';

describe('validation schemas', () => {
  it('validates a U.S. ZIP code', () => {
    expect(zipCodeSchema.safeParse('10011').success).toBe(true);
    expect(zipCodeSchema.safeParse('10A11').success).toBe(false);
  });

  it('validates ZIP search payload', () => {
    const parsed = pharmacySearchByZipSchema.safeParse({
      zipCode: '10011',
      radiusMiles: 15
    });

    expect(parsed.success).toBe(true);
  });

  it('validates location search payload', () => {
    const parsed = pharmacySearchByLocationSchema.safeParse({
      latitude: 40.7411,
      longitude: -73.9897
    });

    expect(parsed.success).toBe(true);
  });

  it('rejects missing coordinates for coords query type', () => {
    const parsed = pharmacySearchInputSchema.safeParse({
      queryType: 'coords'
    });

    expect(parsed.success).toBe(false);
  });
});
