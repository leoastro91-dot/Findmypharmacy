import { Coordinates, Pharmacy } from '@/domain/entities/pharmacy';

export interface PharmacySearchProvider {
  searchNearby: (coordinates: Coordinates, radiusMiles: number) => Promise<Pharmacy[]>;
  searchByName: (name: string, coordinates: Coordinates, radiusMiles: number) => Promise<Pharmacy[]>;
  getById: (id: string) => Promise<Pharmacy | null>;
}
