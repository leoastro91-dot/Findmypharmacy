'use client';

import { create } from 'zustand';

import type { PharmacyResponseDto } from '@/application/dtos/pharmacy-dtos';
import type { SearchMode } from '@/domain/entities/platform-settings';
import { apiClient } from '@/presentation/hooks/api-client';

export type PharmacyCardViewModel = PharmacyResponseDto;

export const SEARCH_ERROR_CODES = {
  invalidZip: 'INVALID_ZIP',
  zipNotFound: 'ZIP_NOT_FOUND',
  searchTypeDisabled: 'SEARCH_TYPE_DISABLED',
  outsideUsGeo: 'OUTSIDE_US_GEO',
  geolocationNotSupported: 'GEOLOCATION_NOT_SUPPORTED',
  locationPermissionDenied: 'LOCATION_PERMISSION_DENIED',
  locationUnavailable: 'LOCATION_UNAVAILABLE',
  searchFailed: 'SEARCH_FAILED'
} as const;

export type SearchErrorCode = (typeof SEARCH_ERROR_CODES)[keyof typeof SEARCH_ERROR_CODES];

interface SearchState {
  loading: boolean;
  errorCode: SearchErrorCode | null;
  results: PharmacyCardViewModel[];
  queryZip: string;
  setQueryZip: (value: string) => void;
  setErrorCode: (errorCode: SearchErrorCode | null) => void;
  searchByZip: (zipCode: string) => Promise<void>;
  searchByCoordinates: (latitude: number, longitude: number) => Promise<void>;
  clearError: () => void;
}

interface SearchResponse {
  queryType: SearchMode;
  zipCode?: string;
  coordinates: {
    latitude: number;
    longitude: number;
  };
  results: PharmacyCardViewModel[];
}

const toSearchErrorCode = (errorCode?: string): SearchErrorCode => {
  switch (errorCode) {
    case SEARCH_ERROR_CODES.zipNotFound:
      return SEARCH_ERROR_CODES.zipNotFound;
    case SEARCH_ERROR_CODES.searchTypeDisabled:
      return SEARCH_ERROR_CODES.searchTypeDisabled;
    case SEARCH_ERROR_CODES.outsideUsGeo:
      return SEARCH_ERROR_CODES.outsideUsGeo;
    default:
      return SEARCH_ERROR_CODES.searchFailed;
  }
};

export const useSearchStore = create<SearchState>((set) => {
  const executeSearch = async (url: string, body: Record<string, unknown>) => {
    set({ loading: true, errorCode: null });

    const response = await apiClient.post<SearchResponse>(url, body);

    if (!response.success || !response.data) {
      set({
        loading: false,
        errorCode: toSearchErrorCode(response.error?.code)
      });
      return;
    }

    set({
      loading: false,
      results: response.data.results,
      errorCode: null
    });
  };

  return {
    loading: false,
    errorCode: null,
    results: [],
    queryZip: '',
    setQueryZip: (value) => set({ queryZip: value }),
    setErrorCode: (errorCode) => set({ errorCode }),
    clearError: () => set({ errorCode: null }),
    searchByZip: async (zipCode) => {
      await executeSearch('/api/v1/pharmacies/search-by-zip', {
        zipCode
      });
    },
    searchByCoordinates: async (latitude, longitude) => {
      await executeSearch('/api/v1/pharmacies/search-by-location', {
        latitude,
        longitude
      });
    }
  };
});
