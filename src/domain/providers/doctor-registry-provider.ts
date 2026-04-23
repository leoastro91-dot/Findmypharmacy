export interface DoctorRecord {
  providerId: string;
  npi?: string;
  fullName?: string;
  specialty?: string;
  practiceAddress?: string;
  city?: string;
  state?: string;
  zipCode?: string;
  phone?: string;
  sourceReference?: string;
  updatedAt?: string;
}

export interface DoctorRegistryProvider {
  search: (query: string) => Promise<DoctorRecord[]>;
  getByProviderId: (providerId: string) => Promise<DoctorRecord | null>;
}
