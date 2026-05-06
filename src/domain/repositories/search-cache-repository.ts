export interface SearchCacheRepository {
  getByKey: <T>(cacheKey: string) => Promise<T | null>;
  save: <T>(cacheKey: string, payload: T, ttlMinutes: number) => Promise<void>;
}
