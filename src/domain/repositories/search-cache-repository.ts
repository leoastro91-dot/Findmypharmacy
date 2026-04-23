import { PharmacySearchCandidate } from '@/domain/entities/pharmacy';

export interface SearchCacheRepository {
  getByKey: (cacheKey: string) => Promise<PharmacySearchCandidate[] | null>;
  save: (cacheKey: string, payload: PharmacySearchCandidate[], ttlMinutes: number) => Promise<void>;
}
