export interface Coordinates {
  latitude: number;
  longitude: number;
}

export interface DoctorSearchResult {
  id: string;
  npi: string;
  fullName: string;
  firstName: string | null;
  lastName: string | null;
  credential: string | null;
  specialty: string | null;
  addressLine1: string | null;
  city: string | null;
  state: string | null;
  zipCode: string | null;
  phone: string | null;
  distanceMiles: number | null;
  sourceReference: string;
}
