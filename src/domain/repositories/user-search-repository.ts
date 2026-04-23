export interface UserSearchRepository {
  saveSearch: (input: {
    searchType: 'ZIP' | 'GEOLOCATION';
    zipCode?: string;
    latitude?: number;
    longitude?: number;
    resultCount: number;
  }) => Promise<void>;
}
