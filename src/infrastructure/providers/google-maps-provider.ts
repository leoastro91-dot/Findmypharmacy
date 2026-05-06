import { env } from '@/config/env';
import { METERS_PER_MILE } from '@/config/constants';
import { Coordinates, Pharmacy } from '@/domain/entities/pharmacy';
import { PharmacySearchProvider } from '@/domain/providers/pharmacy-search-provider';
import { ZipGeocodingProvider } from '@/domain/providers/zip-geocoding-provider';

interface GoogleGeocodeResponse {
  results?: Array<{
    geometry?: {
      location?: {
        lat?: number;
        lng?: number;
      };
    };
  }>;
}

interface GooglePlaceResponse {
  id?: string;
  displayName?: {
    text?: string;
  };
  formattedAddress?: string;
  location?: {
    latitude?: number;
    longitude?: number;
  };
  nationalPhoneNumber?: string;
  websiteUri?: string;
  regularOpeningHours?: {
    weekdayDescriptions?: string[];
  };
}

interface GooglePlacesSearchResponse {
  places?: GooglePlaceResponse[];
}

interface ParsedAddress {
  addressLine1: string;
  city: string;
  state: string;
  zipCode: string;
}

const GOOGLE_GEOCODING_ENDPOINT = 'https://maps.googleapis.com/maps/api/geocode/json';
const GOOGLE_PLACES_NEARBY_ENDPOINT = 'https://places.googleapis.com/v1/places:searchNearby';
const GOOGLE_PLACES_TEXT_SEARCH_ENDPOINT = 'https://places.googleapis.com/v1/places:searchText';
const GOOGLE_PLACES_DETAILS_ENDPOINT = 'https://places.googleapis.com/v1/places';
const FALLBACK_ADDRESS_VALUE = 'N/A';
const SOURCE_REFERENCE = 'Google Maps Places API (New)';
const SOURCE_DOCUMENT_URL = 'https://developers.google.com/maps/documentation/places/web-service';

const PLACES_FIELD_MASK = [
  'places.id',
  'places.displayName.text',
  'places.formattedAddress',
  'places.location',
  'places.nationalPhoneNumber',
  'places.websiteUri',
  'places.regularOpeningHours.weekdayDescriptions'
].join(',');

const PLACE_DETAILS_FIELD_MASK = [
  'id',
  'displayName.text',
  'formattedAddress',
  'location',
  'nationalPhoneNumber',
  'websiteUri',
  'regularOpeningHours.weekdayDescriptions'
].join(',');

const parseUsAddress = (formattedAddress: string | undefined): ParsedAddress => {
  if (!formattedAddress) {
    return {
      addressLine1: FALLBACK_ADDRESS_VALUE,
      city: FALLBACK_ADDRESS_VALUE,
      state: FALLBACK_ADDRESS_VALUE,
      zipCode: FALLBACK_ADDRESS_VALUE
    };
  }

  const match = formattedAddress.match(
    /^(.*?),\s*([^,]+),\s*([A-Z]{2})\s*(\d{5}(?:-\d{4})?)(?:,\s*USA)?$/i
  );

  if (!match) {
    return {
      addressLine1: formattedAddress,
      city: FALLBACK_ADDRESS_VALUE,
      state: FALLBACK_ADDRESS_VALUE,
      zipCode: FALLBACK_ADDRESS_VALUE
    };
  }

  const [, addressLine1, city, state, zipCode] = match;

  return {
    addressLine1: addressLine1?.trim() || FALLBACK_ADDRESS_VALUE,
    city: city?.trim() || FALLBACK_ADDRESS_VALUE,
    state: state?.trim() || FALLBACK_ADDRESS_VALUE,
    zipCode: zipCode?.trim().slice(0, 5) || FALLBACK_ADDRESS_VALUE
  };
};

const toPharmacy = (place: GooglePlaceResponse): Pharmacy | null => {
  const placeId = place.id?.trim();
  const latitude = place.location?.latitude;
  const longitude = place.location?.longitude;

  if (!placeId || typeof latitude !== 'number' || typeof longitude !== 'number') {
    return null;
  }

  const addressParts = parseUsAddress(place.formattedAddress);
  const name = place.displayName?.text?.trim() || 'Pharmacy';

  return {
    id: placeId,
    name,
    normalizedName: name.toLowerCase(),
    addressLine1: addressParts.addressLine1,
    city: addressParts.city,
    state: addressParts.state,
    zipCode: addressParts.zipCode,
    phone: place.nationalPhoneNumber ?? null,
    hours: place.regularOpeningHours?.weekdayDescriptions?.join(' | ') ?? null,
    website: place.websiteUri ?? null,
    sourceReference: SOURCE_REFERENCE,
    sourceDocumentUrl: SOURCE_DOCUMENT_URL,
    coordinates: {
      latitude,
      longitude
    }
  };
};

export class GoogleMapsProvider implements PharmacySearchProvider, ZipGeocodingProvider {
  public async geocodeZipCode(zipCode: string): Promise<Coordinates | null> {
    const params = new URLSearchParams({
      address: `${zipCode}, USA`,
      components: 'country:US',
      key: env.GOOGLE_MAPS_SERVER_API_KEY
    });

    const response = await fetch(`${GOOGLE_GEOCODING_ENDPOINT}?${params.toString()}`, {
      method: 'GET'
    });

    if (!response.ok) {
      const errorPayload = await response.text();
      throw new Error(`Google Geocoding API error: ${response.status} ${errorPayload}`);
    }

    const payload = (await response.json()) as GoogleGeocodeResponse;
    const location = payload.results?.[0]?.geometry?.location;

    if (!location || typeof location.lat !== 'number' || typeof location.lng !== 'number') {
      return null;
    }

    return {
      latitude: location.lat,
      longitude: location.lng
    };
  }

  public async searchNearby(coordinates: Coordinates, radiusMiles: number): Promise<Pharmacy[]> {
    const radiusMeters = Math.round(radiusMiles * METERS_PER_MILE);

    const response = await fetch(GOOGLE_PLACES_NEARBY_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Goog-Api-Key': env.GOOGLE_MAPS_SERVER_API_KEY,
        'X-Goog-FieldMask': PLACES_FIELD_MASK
      },
      body: JSON.stringify({
        includedTypes: ['pharmacy'],
        maxResultCount: 20,
        rankPreference: 'DISTANCE',
        locationRestriction: {
          circle: {
            center: {
              latitude: coordinates.latitude,
              longitude: coordinates.longitude
            },
            radius: radiusMeters
          }
        }
      })
    });

    if (!response.ok) {
      const errorPayload = await response.text();
      throw new Error(`Google Places Nearby API error: ${response.status} ${errorPayload}`);
    }

    const payload = (await response.json()) as GooglePlacesSearchResponse;

    return (payload.places ?? [])
      .map((place) => toPharmacy(place))
      .filter((place): place is Pharmacy => Boolean(place));
  }

  public async searchByName(name: string, coordinates: Coordinates, radiusMiles: number): Promise<Pharmacy[]> {
    const radiusMeters = Math.round(radiusMiles * METERS_PER_MILE);

    const response = await fetch(GOOGLE_PLACES_TEXT_SEARCH_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Goog-Api-Key': env.GOOGLE_MAPS_SERVER_API_KEY,
        'X-Goog-FieldMask': PLACES_FIELD_MASK
      },
      body: JSON.stringify({
        textQuery: `${name} pharmacy`,
        maxResultCount: 20,
        rankPreference: 'DISTANCE',
        locationBias: {
          circle: {
            center: {
              latitude: coordinates.latitude,
              longitude: coordinates.longitude
            },
            radius: radiusMeters
          }
        }
      })
    });

    if (!response.ok) {
      const errorPayload = await response.text();
      throw new Error(`Google Places Text Search API error: ${response.status} ${errorPayload}`);
    }

    const payload = (await response.json()) as GooglePlacesSearchResponse;

    return (payload.places ?? [])
      .map((place) => toPharmacy(place))
      .filter((place): place is Pharmacy => Boolean(place));
  }

  public async getById(id: string): Promise<Pharmacy | null> {
    const encodedPlaceId = encodeURIComponent(id);
    const response = await fetch(`${GOOGLE_PLACES_DETAILS_ENDPOINT}/${encodedPlaceId}`, {
      method: 'GET',
      headers: {
        'X-Goog-Api-Key': env.GOOGLE_MAPS_SERVER_API_KEY,
        'X-Goog-FieldMask': PLACE_DETAILS_FIELD_MASK
      }
    });

    if (!response.ok) {
      if (response.status === 404) {
        return null;
      }

      const errorPayload = await response.text();
      throw new Error(`Google Place Details API error: ${response.status} ${errorPayload}`);
    }

    const payload = (await response.json()) as GooglePlaceResponse;
    return toPharmacy(payload);
  }
}
