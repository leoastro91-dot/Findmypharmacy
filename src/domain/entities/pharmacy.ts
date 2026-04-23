export interface Coordinates {
  latitude: number;
  longitude: number;
}

export interface Pharmacy {
  id: string;
  name: string;
  normalizedName: string;
  addressLine1: string;
  city: string;
  state: string;
  zipCode: string;
  phone: string | null;
  hours: string | null;
  website: string | null;
  sourceReference: string;
  sourceDocumentUrl: string | null;
  coordinates: Coordinates;
}

export interface PharmacySearchCandidate extends Pharmacy {
  distanceMiles: number;
  distanceScore: number;
  sponsorPriorityScore: number;
  dataQualityScore: number;
  finalScore: number;
  sponsored: boolean;
}

export interface RankingConfig {
  distanceWeight: number;
  sponsorPriorityWeight: number;
  dataQualityWeight: number;
  sponsorInfluenceRadius: number;
}
