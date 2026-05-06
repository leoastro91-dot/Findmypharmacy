import { env } from '@/config/env';
import { METERS_PER_MILE } from '@/config/constants';
import { Coordinates, Pharmacy } from '@/domain/entities/pharmacy';
import { PharmacySearchProvider } from '@/domain/providers/pharmacy-search-provider';
import { ZipGeocodingProvider } from '@/domain/providers/zip-geocoding-provider';

interface NominatimAddress {
  house_number?: string;
  road?: string;
  city?: string;
  town?: string;
  village?: string;
  county?: string;
  state?: string;
  state_code?: string;
  postcode?: string;
}

interface NominatimPlace {
  osm_type?: 'node' | 'way' | 'relation';
  osm_id?: number | string;
  place_id?: number | string;
  lat?: string;
  lon?: string;
  name?: string;
  display_name?: string;
  address?: NominatimAddress;
}

const FALLBACK_ADDRESS_VALUE = 'N/A';
const SOURCE_REFERENCE = 'OpenStreetMap Nominatim';
const SOURCE_DOCUMENT_URL = 'https://nominatim.openstreetmap.org/ui/search.html';
const NOMINATIM_SEARCH_ENDPOINT = 'https://nominatim.openstreetmap.org/search';
const NOMINATIM_LOOKUP_ENDPOINT = 'https://nominatim.openstreetmap.org/lookup';
const USER_AGENT = `FindMyPharmacy/1.0 (${env.NOMINATIM_CONTACT_EMAIL})`;

const parseNumber = (value: string | number | undefined): number | null => {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return value;
  }

  if (typeof value === 'string') {
    const parsed = Number(value);
    if (Number.isFinite(parsed)) {
      return parsed;
    }
  }

  return null;
};

const metersToMiles = (meters: number): number => {
  return meters / METERS_PER_MILE;
};

const toStateCode = (value: string | undefined): string => {
  if (!value) {
    return FALLBACK_ADDRESS_VALUE;
  }

  const normalized = value.trim();

  if (normalized.length === 2) {
    return normalized.toUpperCase();
  }

  if (normalized.includes('-')) {
    const segments = normalized.split('-');
    return (segments[segments.length - 1] ?? FALLBACK_ADDRESS_VALUE).toUpperCase();
  }

  return normalized.slice(0, 10);
};

const parseZip = (input: string | undefined): string => {
  if (!input) {
    return FALLBACK_ADDRESS_VALUE;
  }

  const match = input.match(/\b\d{5}(?:-\d{4})?\b/);
  return match ? match[0].slice(0, 5) : FALLBACK_ADDRESS_VALUE;
};

const extractAddressLine1 = (place: NominatimPlace): string => {
  const houseNumber = place.address?.house_number?.trim();
  const road = place.address?.road?.trim();

  if (houseNumber && road) {
    return `${houseNumber} ${road}`.slice(0, 200);
  }

  if (road) {
    return road.slice(0, 200);
  }

  if (place.name?.trim()) {
    return place.name.trim().slice(0, 200);
  }

  const firstSegment = place.display_name?.split(',')[0]?.trim();
  return (firstSegment || FALLBACK_ADDRESS_VALUE).slice(0, 200);
};

const extractCity = (address: NominatimAddress | undefined): string => {
  return (
    address?.city?.trim() ||
    address?.town?.trim() ||
    address?.village?.trim() ||
    address?.county?.trim() ||
    FALLBACK_ADDRESS_VALUE
  ).slice(0, 100);
};

const toNominatimId = (place: NominatimPlace): string | null => {
  if (!place.osm_type || place.osm_id === undefined || place.osm_id === null) {
    return null;
  }

  return `nominatim:${place.osm_type}:${String(place.osm_id)}`;
};

const toLookupId = (id: string): string | null => {
  const match = id.match(/^nominatim:(node|way|relation):(\d+)$/);
  if (!match) {
    return null;
  }

  const [, osmType, osmId] = match;
  const typePrefix = osmType === 'node' ? 'N' : osmType === 'way' ? 'W' : 'R';
  return `${typePrefix}${osmId}`;
};

const toPharmacy = (place: NominatimPlace): Pharmacy | null => {
  const id = toNominatimId(place);
  const latitude = parseNumber(place.lat);
  const longitude = parseNumber(place.lon);

  if (!id || latitude === null || longitude === null) {
    return null;
  }

  const name = place.name?.trim() || place.display_name?.split(',')[0]?.trim() || 'Pharmacy';
  const postcode = parseZip(place.address?.postcode ?? place.display_name);

  return {
    id,
    name,
    normalizedName: name.toLowerCase(),
    addressLine1: extractAddressLine1(place),
    city: extractCity(place.address),
    state: toStateCode(place.address?.state_code ?? place.address?.state),
    zipCode: postcode,
    phone: null,
    hours: null,
    website: null,
    sourceReference: SOURCE_REFERENCE,
    sourceDocumentUrl: SOURCE_DOCUMENT_URL,
    coordinates: {
      latitude,
      longitude
    }
  };
};

const buildViewBox = (coordinates: Coordinates, radiusMiles: number): string => {
  const latDelta = radiusMiles / 69;
  const lngDelta = radiusMiles / (69 * Math.max(Math.cos((coordinates.latitude * Math.PI) / 180), 0.2));

  const left = coordinates.longitude - lngDelta;
  const right = coordinates.longitude + lngDelta;
  const top = coordinates.latitude + latDelta;
  const bottom = coordinates.latitude - latDelta;

  return `${left},${top},${right},${bottom}`;
};

const distanceMiles = (from: Coordinates, to: Coordinates): number => {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const earthRadiusMeters = 6371000;

  const dLat = toRad(to.latitude - from.latitude);
  const dLon = toRad(to.longitude - from.longitude);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(from.latitude)) * Math.cos(toRad(to.latitude)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return metersToMiles(earthRadiusMeters * c);
};

export class NominatimPharmacyProvider implements PharmacySearchProvider, ZipGeocodingProvider {
  private async search(params: URLSearchParams): Promise<NominatimPlace[]> {
    const response = await fetch(`${NOMINATIM_SEARCH_ENDPOINT}?${params.toString()}`, {
      method: 'GET',
      headers: {
        'User-Agent': USER_AGENT,
        'Accept-Language': 'en-US,en;q=0.9'
      }
    });

    if (!response.ok) {
      const errorPayload = await response.text();
      throw new Error(`Nominatim search error: ${response.status} ${errorPayload}`);
    }

    const payload = (await response.json()) as NominatimPlace[];
    return Array.isArray(payload) ? payload : [];
  }

  public async geocodeZipCode(zipCode: string): Promise<Coordinates | null> {
    const params = new URLSearchParams({
      format: 'jsonv2',
      countrycodes: 'us',
      postalcode: zipCode,
      limit: '1',
      email: env.NOMINATIM_CONTACT_EMAIL
    });

    const results = await this.search(params);
    const first = results[0];
    const latitude = parseNumber(first?.lat);
    const longitude = parseNumber(first?.lon);

    if (latitude === null || longitude === null) {
      return null;
    }

    return {
      latitude,
      longitude
    };
  }

  public async searchNearby(coordinates: Coordinates, radiusMiles: number): Promise<Pharmacy[]> {
    const params = new URLSearchParams({
      format: 'jsonv2',
      q: 'pharmacy',
      countrycodes: 'us',
      limit: '50',
      bounded: '1',
      addressdetails: '1',
      viewbox: buildViewBox(coordinates, radiusMiles),
      email: env.NOMINATIM_CONTACT_EMAIL
    });

    const results = await this.search(params);

    return results
      .map((item) => toPharmacy(item))
      .filter((item): item is Pharmacy => Boolean(item))
      .filter((item) => distanceMiles(coordinates, item.coordinates) <= radiusMiles);
  }

  public async searchByName(name: string, coordinates: Coordinates, radiusMiles: number): Promise<Pharmacy[]> {
    const params = new URLSearchParams({
      format: 'jsonv2',
      q: `${name} pharmacy`,
      countrycodes: 'us',
      limit: '50',
      bounded: '1',
      addressdetails: '1',
      viewbox: buildViewBox(coordinates, radiusMiles),
      email: env.NOMINATIM_CONTACT_EMAIL
    });

    const results = await this.search(params);

    return results
      .map((item) => toPharmacy(item))
      .filter((item): item is Pharmacy => Boolean(item))
      .filter((item) => distanceMiles(coordinates, item.coordinates) <= radiusMiles);
  }

  public async getById(id: string): Promise<Pharmacy | null> {
    const osmLookupId = toLookupId(id);

    if (!osmLookupId) {
      return null;
    }

    const params = new URLSearchParams({
      format: 'jsonv2',
      osm_ids: osmLookupId,
      addressdetails: '1',
      email: env.NOMINATIM_CONTACT_EMAIL
    });

    const response = await fetch(`${NOMINATIM_LOOKUP_ENDPOINT}?${params.toString()}`, {
      method: 'GET',
      headers: {
        'User-Agent': USER_AGENT,
        'Accept-Language': 'en-US,en;q=0.9'
      }
    });

    if (!response.ok) {
      return null;
    }

    const payload = (await response.json()) as NominatimPlace[];
    const first = Array.isArray(payload) ? payload[0] : null;

    if (!first) {
      return null;
    }

    const normalized: NominatimPlace = {
      ...first,
      osm_type: first.osm_type,
      osm_id: first.osm_id
    };

    return toPharmacy(normalized);
  }
}
