export interface MedicationRecord {
  drugId: string;
  setId?: string;
  ndcCode?: string;
  genericName?: string;
  brandName?: string;
  activeIngredients?: Array<{ name: string; strength?: string }>;
  dosageForm?: string;
  route?: string;
  warnings?: string;
  indications?: string;
  dosageAdministration?: string;
  description?: string;
  sourceReference?: string;
  sourceDocumentUrl?: string;
  updatedAt?: string;
}

export interface MedicationDataProvider {
  search: (query: string) => Promise<MedicationRecord[]>;
  getByDrugId: (drugId: string) => Promise<MedicationRecord | null>;
}
