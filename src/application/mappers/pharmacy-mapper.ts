import { PharmacyResponseDto, RankedPharmacy } from '@/application/dtos/pharmacy-dtos';
import { EmbeddedMapBehavior, FieldVisibilitySettings } from '@/domain/entities/platform-settings';

const roundDistance = (value: number): number => Math.round(value * 10) / 10;

const toMapUrl = (latitude: number, longitude: number, embeddedMapBehavior: EmbeddedMapBehavior): string => {
  if (embeddedMapBehavior === 'disabled') {
    return '';
  }

  return `https://www.google.com/maps?q=${latitude},${longitude}`;
};

export const toPharmacyResponseDto = (
  pharmacy: RankedPharmacy,
  options?: {
    fieldVisibility: FieldVisibilitySettings;
    embeddedMapBehavior: EmbeddedMapBehavior;
  }
): PharmacyResponseDto => {
  const fullAddress = `${pharmacy.addressLine1}, ${pharmacy.city}, ${pharmacy.state} ${pharmacy.zipCode}`;
  const embeddedMapBehavior = options?.embeddedMapBehavior ?? 'enabled';
  const mapUrl = toMapUrl(pharmacy.coordinates.latitude, pharmacy.coordinates.longitude, embeddedMapBehavior);

  return {
    id: pharmacy.id,
    placeId: pharmacy.id,
    name: pharmacy.name,
    address: fullAddress,
    latitude: pharmacy.coordinates.latitude,
    longitude: pharmacy.coordinates.longitude,
    distanceMiles: roundDistance(pharmacy.distanceMiles),
    phone: options?.fieldVisibility.showPhone ?? true ? pharmacy.phone : null,
    website: pharmacy.website,
    openingHours: options?.fieldVisibility.showHours ?? true ? pharmacy.hours : null,
    isSponsored: options?.fieldVisibility.showSponsoredBadge ?? true ? pharmacy.sponsored : false,
    source: options?.fieldVisibility.showSource ?? true ? pharmacy.sourceReference : '',
    placeType: 'pharmacy',
    openingMapsUrl: `https://www.google.com/maps/search/?api=1&query=${pharmacy.coordinates.latitude},${pharmacy.coordinates.longitude}`,
    prioritized: pharmacy.sponsorPriorityScore > 0,
    mapUrl,
    contactUrl: pharmacy.phone ? `tel:${pharmacy.phone}` : pharmacy.website,
    detailUrl: `/find-pharmacy/${pharmacy.id}`,
    sourceReference: options?.fieldVisibility.showSource ?? true ? pharmacy.sourceReference : ''
  };
};
