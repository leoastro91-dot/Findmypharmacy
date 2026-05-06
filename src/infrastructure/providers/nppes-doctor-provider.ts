import { env } from '@/config/env';
import { DoctorRecord, DoctorRegistryProvider } from '@/domain/providers/doctor-registry-provider';

interface NppesResponse {
  results?: NppesProvider[];
}

interface NppesProvider {
  number?: string;
  basic?: {
    first_name?: string;
    last_name?: string;
    credential?: string;
    last_updated?: string;
    organization_name?: string;
  };
  taxonomies?: Array<{
    desc?: string;
    primary?: boolean;
  }>;
  addresses?: Array<{
    address_purpose?: string;
    address_1?: string;
    address_2?: string;
    city?: string;
    state?: string;
    postal_code?: string;
    telephone_number?: string;
  }>;
}

const SOURCE_REFERENCE = 'NPPES NPI Registry API';

const takePrimaryTaxonomy = (
  taxonomies: Array<{
    desc?: string;
    primary?: boolean;
  }> | undefined
): string | null => {
  if (!taxonomies || taxonomies.length === 0) {
    return null;
  }

  const primary = taxonomies.find((item) => item.primary && item.desc?.trim());
  if (primary?.desc) {
    return primary.desc.trim();
  }

  const first = taxonomies.find((item) => item.desc?.trim());
  return first?.desc?.trim() || null;
};

const pickAddress = (
  addresses: NppesProvider['addresses']
): {
  addressLine1: string | null;
  city: string | null;
  state: string | null;
  zipCode: string | null;
  phone: string | null;
} => {
  const rows = addresses ?? [];
  const location = rows.find((item) => item.address_purpose === 'LOCATION');
  const selected = location ?? rows[0];

  if (!selected) {
    return {
      addressLine1: null,
      city: null,
      state: null,
      zipCode: null,
      phone: null
    };
  }

  const addressLine1 = [selected.address_1, selected.address_2].filter(Boolean).join(' ').trim() || null;

  return {
    addressLine1,
    city: selected.city?.trim() || null,
    state: selected.state?.trim() || null,
    zipCode: selected.postal_code?.trim().slice(0, 5) || null,
    phone: selected.telephone_number?.trim() || null
  };
};

const toDoctorRecord = (provider: NppesProvider): DoctorRecord | null => {
  const npi = provider.number?.trim();

  if (!npi) {
    return null;
  }

  const firstName = provider.basic?.first_name?.trim() || null;
  const lastName = provider.basic?.last_name?.trim() || null;
  const credential = provider.basic?.credential?.trim() || null;
  const organizationName = provider.basic?.organization_name?.trim() || null;

  const fullName =
    [firstName, lastName].filter(Boolean).join(' ').trim() || organizationName || `Provider ${npi}`;

  const address = pickAddress(provider.addresses);

  return {
    id: npi,
    providerId: npi,
    npi,
    fullName,
    firstName,
    lastName,
    credential,
    specialty: takePrimaryTaxonomy(provider.taxonomies),
    addressLine1: address.addressLine1,
    city: address.city,
    state: address.state,
    zipCode: address.zipCode,
    phone: address.phone,
    sourceReference: SOURCE_REFERENCE,
    updatedAt: provider.basic?.last_updated || null
  };
};

const splitProviderName = (name: string): { firstName?: string; lastName?: string } => {
  const trimmed = name.trim();
  const parts = trimmed.split(/\s+/).filter(Boolean);

  if (parts.length >= 2) {
    return {
      firstName: parts[0],
      lastName: parts.slice(1).join(' ')
    };
  }

  return {
    lastName: trimmed
  };
};

export class NppesDoctorProvider implements DoctorRegistryProvider {
  private readonly baseUrl: string;

  constructor() {
    this.baseUrl = env.NPPES_BASE_URL;
  }

  private async callApi(params: Record<string, string>): Promise<DoctorRecord[]> {
    const url = new URL(this.baseUrl);

    Object.entries({
      version: '2.1',
      enumeration_type: 'NPI-1',
      limit: String(env.NPPES_MAX_RESULTS),
      ...params
    }).forEach(([key, value]) => {
      if (value.trim().length > 0) {
        url.searchParams.set(key, value);
      }
    });

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        Accept: 'application/json'
      }
    });

    if (!response.ok) {
      const errorPayload = await response.text();
      throw new Error(`NPPES API error: ${response.status} ${errorPayload}`);
    }

    const payload = (await response.json()) as NppesResponse;

    return (payload.results ?? [])
      .map(toDoctorRecord)
      .filter((item): item is DoctorRecord => Boolean(item));
  }

  public async searchByZip(zipCode: string, limit: number): Promise<DoctorRecord[]> {
    const result = await this.callApi({
      postal_code: zipCode,
      limit: String(Math.max(1, Math.min(limit, env.NPPES_MAX_RESULTS)))
    });

    return result;
  }

  public async searchByName(name: string, zipCode: string | undefined, limit: number): Promise<DoctorRecord[]> {
    const parsedName = splitProviderName(name);

    const result = await this.callApi({
      first_name: parsedName.firstName ?? '',
      last_name: parsedName.lastName ?? name,
      postal_code: zipCode ?? '',
      limit: String(Math.max(1, Math.min(limit, env.NPPES_MAX_RESULTS)))
    });

    return result;
  }

  public async getByProviderId(providerId: string): Promise<DoctorRecord | null> {
    const records = await this.callApi({
      number: providerId,
      limit: '1'
    });

    return records[0] ?? null;
  }
}
