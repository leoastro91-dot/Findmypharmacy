import { describe, expect, it } from 'vitest';

import { toPharmacyResponseDto } from '@/application/mappers/pharmacy-mapper';
import { RankedPharmacy } from '@/application/dtos/pharmacy-dtos';

const rankedPharmacyFixture: RankedPharmacy = {
  id: 'google-place-123',
  name: 'Sample Pharmacy',
  normalizedName: 'sample pharmacy',
  addressLine1: '123 Main St',
  city: 'New York',
  state: 'NY',
  zipCode: '10011',
  phone: '+1 212-555-0101',
  hours: 'Mon-Fri 8:00 AM - 8:00 PM',
  website: 'https://example.com/pharmacy',
  sourceReference: 'Google Maps Places API (New)',
  sourceDocumentUrl: 'https://developers.google.com/maps/documentation/places/web-service',
  coordinates: {
    latitude: 40.7411,
    longitude: -73.9897
  },
  distanceMiles: 1.25,
  distanceScore: 0.8,
  sponsorPriorityScore: 0.2,
  dataQualityScore: 1,
  finalScore: 0.82,
  sponsored: true
};

describe('toPharmacyResponseDto', () => {
  it('normalizes search result fields for API response', () => {
    const result = toPharmacyResponseDto(rankedPharmacyFixture, {
      fieldVisibility: {
        showPhone: true,
        showHours: true,
        showSource: true,
        showSponsoredBadge: true
      },
      embeddedMapBehavior: 'enabled'
    });

    expect(result.id).toBe('google-place-123');
    expect(result.placeId).toBe('google-place-123');
    expect(result.address).toContain('123 Main St');
    expect(result.latitude).toBe(40.7411);
    expect(result.longitude).toBe(-73.9897);
    expect(result.distanceMiles).toBe(1.3);
    expect(result.openingHours).toBe('Mon-Fri 8:00 AM - 8:00 PM');
    expect(result.isSponsored).toBe(true);
    expect(result.source).toBe('Google Maps Places API (New)');
    expect(result.openingMapsUrl).toContain('google.com/maps/search');
  });
});
