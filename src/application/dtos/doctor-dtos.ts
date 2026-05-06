import { DoctorSearchResult } from '@/domain/entities/doctor';

export interface SearchDoctorsByZipRequestDto {
  zipCode: string;
  radiusMiles?: number;
}

export interface SearchDoctorsByNameRequestDto {
  name: string;
  zipCode?: string;
  radiusMiles?: number;
}

export interface SearchDoctorsResponseDto {
  queryType: 'zip' | 'name';
  zipCode?: string;
  name?: string;
  results: DoctorSearchResult[];
}
