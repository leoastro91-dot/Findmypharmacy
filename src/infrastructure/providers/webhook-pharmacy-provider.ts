import { env } from '@/config/env';
import { Coordinates, Pharmacy } from '@/domain/entities/pharmacy';
import { PharmacySearchProvider } from '@/domain/providers/pharmacy-search-provider';
import { ZipGeocodingProvider } from '@/domain/providers/zip-geocoding-provider';

interface WebhookRequest {
  action: 'searchNearby' | 'searchByName' | 'getById' | 'geocodeZip';
  payload: Record<string, unknown>;
}

interface ParsedAddress {
  addressLine1: string;
  city: string;
  state: string;
  zipCode: string;
}

const FALLBACK_ADDRESS_VALUE = 'N/A';
const SOURCE_REFERENCE = 'Webhook Provider (Google Search Demo)';
const SOURCE_DOCUMENT_URL = 'https://developers.google.com/maps';

const parseAddress = (address: string | null | undefined): ParsedAddress => {
  if (!address) {
    return {
      addressLine1: FALLBACK_ADDRESS_VALUE,
      city: FALLBACK_ADDRESS_VALUE,
      state: FALLBACK_ADDRESS_VALUE,
      zipCode: FALLBACK_ADDRESS_VALUE
    };
  }

  const match = address.match(/^(.*?),\s*([^,]+),\s*([A-Z]{2})\s*(\d{5}(?:-\d{4})?)/i);

  if (!match) {
    return {
      addressLine1: address,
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

const parseNumber = (value: unknown): number | null => {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return value;
  }

  if (typeof value === 'string' && value.trim().length > 0) {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
  }

  return null;
};

const extractItems = (payload: unknown): unknown[] => {
  if (Array.isArray(payload)) {
    return payload;
  }

  if (!payload || typeof payload !== 'object') {
    return [];
  }

  const asRecord = payload as Record<string, unknown>;

  const candidates = [
    asRecord.results,
    asRecord.items,
    asRecord.pharmacies,
    asRecord.data,
    (asRecord.data as Record<string, unknown> | undefined)?.results,
    (asRecord.data as Record<string, unknown> | undefined)?.items,
    (asRecord.data as Record<string, unknown> | undefined)?.pharmacies
  ];

  for (const candidate of candidates) {
    if (Array.isArray(candidate)) {
      return candidate;
    }
  }

  return [];
};

const extractSingle = (payload: unknown): Record<string, unknown> | null => {
  if (payload && typeof payload === 'object' && !Array.isArray(payload)) {
    const asRecord = payload as Record<string, unknown>;

    if (asRecord.pharmacy && typeof asRecord.pharmacy === 'object' && !Array.isArray(asRecord.pharmacy)) {
      return asRecord.pharmacy as Record<string, unknown>;
    }

    if (asRecord.data && typeof asRecord.data === 'object' && !Array.isArray(asRecord.data)) {
      const data = asRecord.data as Record<string, unknown>;
      if (data.pharmacy && typeof data.pharmacy === 'object' && !Array.isArray(data.pharmacy)) {
        return data.pharmacy as Record<string, unknown>;
      }

      if (data.id || data.placeId) {
        return data;
      }
    }

    if (asRecord.id || asRecord.placeId) {
      return asRecord;
    }
  }

  return null;
};

const toPharmacy = (input: unknown): Pharmacy | null => {
  if (!input || typeof input !== 'object') {
    return null;
  }

  const row = input as Record<string, unknown>;
  const id = (row.id ?? row.placeId ?? row.place_id)?.toString().trim();

  const latitude =
    parseNumber(row.latitude) ??
    parseNumber(row.lat) ??
    parseNumber((row.coordinates as Record<string, unknown> | undefined)?.latitude) ??
    parseNumber((row.coordinates as Record<string, unknown> | undefined)?.lat);

  const longitude =
    parseNumber(row.longitude) ??
    parseNumber(row.lng) ??
    parseNumber(row.lon) ??
    parseNumber((row.coordinates as Record<string, unknown> | undefined)?.longitude) ??
    parseNumber((row.coordinates as Record<string, unknown> | undefined)?.lng);

  if (!id || latitude === null || longitude === null) {
    return null;
  }

  const name = (row.name ?? row.title ?? 'Pharmacy').toString().trim() || 'Pharmacy';
  const explicitAddress = (row.address ?? row.formattedAddress ?? row.addressLine1 ?? null)?.toString() ?? null;

  const parsedAddress = parseAddress(explicitAddress);

  const city = (row.city?.toString().trim() || parsedAddress.city || FALLBACK_ADDRESS_VALUE).slice(0, 100);
  const state = (row.state?.toString().trim() || parsedAddress.state || FALLBACK_ADDRESS_VALUE).slice(0, 10);
  const zipCode =
    (row.zipCode?.toString().trim() || row.postalCode?.toString().trim() || parsedAddress.zipCode || FALLBACK_ADDRESS_VALUE)
      .slice(0, 10)
      .replace(/\s+/g, ' ');

  return {
    id,
    name,
    normalizedName: name.toLowerCase(),
    addressLine1: (row.addressLine1?.toString().trim() || parsedAddress.addressLine1 || FALLBACK_ADDRESS_VALUE).slice(0, 200),
    city,
    state,
    zipCode,
    phone: row.phone?.toString().trim() || row.telephone?.toString().trim() || null,
    hours: row.openingHours?.toString().trim() || row.hours?.toString().trim() || null,
    website: row.website?.toString().trim() || row.url?.toString().trim() || null,
    sourceReference: row.source?.toString().trim() || SOURCE_REFERENCE,
    sourceDocumentUrl: row.sourceDocumentUrl?.toString().trim() || row.sourceUrl?.toString().trim() || SOURCE_DOCUMENT_URL,
    coordinates: {
      latitude,
      longitude
    }
  };
};

export class WebhookPharmacyProvider implements PharmacySearchProvider, ZipGeocodingProvider {
  private readonly endpointUrl: string;

  constructor() {
    const endpointUrl = env.PHARMACY_WEBHOOK_URL;

    if (!endpointUrl) {
      throw new Error('PHARMACY_WEBHOOK_URL is required for webhook provider.');
    }

    this.endpointUrl = endpointUrl;
  }

  private async callWebhook(body: WebhookRequest): Promise<unknown> {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), env.PHARMACY_WEBHOOK_TIMEOUT_MS);

    const headers: Record<string, string> = {
      'Content-Type': 'application/json'
    };

    if (env.PHARMACY_WEBHOOK_API_KEY) {
      headers.Authorization = `Bearer ${env.PHARMACY_WEBHOOK_API_KEY}`;
      headers['X-Api-Key'] = env.PHARMACY_WEBHOOK_API_KEY;
    }

    try {
      const response = await fetch(this.endpointUrl, {
        method: 'POST',
        headers,
        body: JSON.stringify(body),
        signal: controller.signal
      });

      if (!response.ok) {
        const errorPayload = await response.text();
        throw new Error(`Webhook provider error: ${response.status} ${errorPayload}`);
      }

      return response.json();
    } finally {
      clearTimeout(timeout);
    }
  }

  public async geocodeZipCode(zipCode: string): Promise<Coordinates | null> {
    const payload = await this.callWebhook({
      action: 'geocodeZip',
      payload: {
        zipCode,
        country: 'US'
      }
    });

    if (payload && typeof payload === 'object') {
      const row = payload as Record<string, unknown>;
      const latitude =
        parseNumber(row.latitude) ??
        parseNumber(row.lat) ??
        parseNumber((row.coordinates as Record<string, unknown> | undefined)?.latitude) ??
        parseNumber((row.data as Record<string, unknown> | undefined)?.latitude) ??
        parseNumber(((row.data as Record<string, unknown> | undefined)?.coordinates as Record<string, unknown> | undefined)?.latitude);

      const longitude =
        parseNumber(row.longitude) ??
        parseNumber(row.lng) ??
        parseNumber((row.coordinates as Record<string, unknown> | undefined)?.longitude) ??
        parseNumber((row.data as Record<string, unknown> | undefined)?.longitude) ??
        parseNumber(((row.data as Record<string, unknown> | undefined)?.coordinates as Record<string, unknown> | undefined)?.longitude);

      if (latitude !== null && longitude !== null) {
        return {
          latitude,
          longitude
        };
      }
    }

    return null;
  }

  public async searchNearby(coordinates: Coordinates, radiusMiles: number): Promise<Pharmacy[]> {
    const payload = await this.callWebhook({
      action: 'searchNearby',
      payload: {
        latitude: coordinates.latitude,
        longitude: coordinates.longitude,
        radiusMiles,
        category: 'pharmacy',
        country: 'US'
      }
    });

    return extractItems(payload)
      .map(toPharmacy)
      .filter((item): item is Pharmacy => Boolean(item));
  }

  public async searchByName(name: string, coordinates: Coordinates, radiusMiles: number): Promise<Pharmacy[]> {
    const payload = await this.callWebhook({
      action: 'searchByName',
      payload: {
        name,
        latitude: coordinates.latitude,
        longitude: coordinates.longitude,
        radiusMiles,
        category: 'pharmacy',
        country: 'US'
      }
    });

    return extractItems(payload)
      .map(toPharmacy)
      .filter((item): item is Pharmacy => Boolean(item));
  }

  public async getById(id: string): Promise<Pharmacy | null> {
    const payload = await this.callWebhook({
      action: 'getById',
      payload: {
        id,
        category: 'pharmacy'
      }
    });

    const parsed = toPharmacy(extractSingle(payload));
    return parsed;
  }
}


