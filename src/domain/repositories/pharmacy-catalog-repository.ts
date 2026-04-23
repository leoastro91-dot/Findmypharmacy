export interface AdminPharmacyItem {
  id: string;
  name: string;
  city: string;
  state: string;
  zipCode: string;
  sponsored: boolean;
  priorityScore: number;
}

export interface PharmacyCatalogRepository {
  listForAdmin: () => Promise<AdminPharmacyItem[]>;
}
