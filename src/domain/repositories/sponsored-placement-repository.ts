export interface SponsoredPlacement {
  pharmacyId: string;
  active: boolean;
  priorityScore: number;
}

export interface SponsoredPlacementRepository {
  getSponsoredMap: () => Promise<Map<string, SponsoredPlacement>>;
  upsertSponsored: (
    pharmacyId: string,
    active: boolean,
    priorityScore: number,
    actor: string
  ) => Promise<SponsoredPlacement>;
}
