import { Coordinates, PharmacySearchCandidate } from '@/domain/entities/pharmacy';
import { SearchMode } from '@/domain/entities/platform-settings';

export interface SearchPharmaciesRequestDto {
  queryType: SearchMode;
  zipCode?: string;
  coordinates?: Coordinates;
  radiusMiles?: number;
}

export interface PharmacyResponseDto {
  id: string;
  placeId: string;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  distanceMiles: number;
  phone: string | null;
  website: string | null;
  openingHours: string | null;
  isSponsored: boolean;
  source: string;
  placeType: 'pharmacy';
  openingMapsUrl: string;
  prioritized: boolean;
  mapUrl: string;
  contactUrl: string | null;
  detailUrl: string;
  sourceReference: string;
}

export interface SearchPharmaciesResponseDto {
  queryType: SearchMode;
  zipCode?: string;
  coordinates: Coordinates;
  results: PharmacyResponseDto[];
}

export interface PharmacyDetailDto {
  id: string;
  name: string;
  addressLine1: string;
  city: string;
  state: string;
  zipCode: string;
  latitude: number;
  longitude: number;
  phone: string | null;
  openingHours: string | null;
  website: string | null;
  isSponsored: boolean;
  source: string;
  placeId: string;
  address: string;
  sourceDocumentUrl: string | null;
}

export type RankedPharmacy = PharmacySearchCandidate;
