export interface DoctorRecord {
  id: string;
  providerId: string;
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
  sourceReference: string;
  updatedAt: string | null;
}

export interface DoctorRegistryProvider {
  searchByZip: (zipCode: string, limit: number) => Promise<DoctorRecord[]>;
  searchByName: (name: string, zipCode: string | undefined, limit: number) => Promise<DoctorRecord[]>;
  getByProviderId: (providerId: string) => Promise<DoctorRecord | null>;
}
