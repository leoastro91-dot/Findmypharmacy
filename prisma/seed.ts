import { PrismaClient } from '@prisma/client';
import { createHash } from 'node:crypto';

const prisma = new PrismaClient();

const hashPassword = (value: string): string =>
  createHash('sha256').update(value).digest('hex');

async function main() {
  await prisma.platformSettings.upsert({
    where: { id: 'default' },
    create: {
      id: 'default',
      defaultSearchRadiusMiles: 25,
      maxResults: 20,
      enabledSearchTypes: ['zip', 'coords'],
      maxDistanceMiles: 50,
      defaultSortOrder: 'score_desc',
      distanceWeight: 0.6,
      sponsorPriorityWeight: 0.25,
      dataQualityWeight: 0.15,
      sponsorInfluenceRadius: 15,
      sponsoredEnabled: true,
      tieBreakerRule: 'distance_then_quality',
      showPhone: true,
      showHours: true,
      showSource: true,
      showSponsoredBadge: true,
      embeddedMapBehavior: 'enabled',
      enforceUsGeoValidation: true,
      defaultLanguage: 'en',
      enabledLanguages: ['en', 'es', 'fr', 'pt'],
      integrationParams: {
        externalAppBaseUrl: null,
        authMode: 'none',
        apiVersion: 'v1',
        webhookEnabled: false
      },
      updatedBy: 'seed'
    },
    update: {}
  });

  await prisma.rankingConfig.upsert({
    where: { id: 'default' },
    create: {
      id: 'default',
      distanceWeight: 0.6,
      sponsorPriorityWeight: 0.25,
      dataQualityWeight: 0.15,
      sponsorInfluenceRadius: 15,
      updatedBy: 'seed'
    },
    update: {}
  });

  await prisma.adminUser.upsert({
    where: { username: 'admin' },
    create: {
      username: 'admin',
      passwordHash: hashPassword('admin123'),
      role: 'admin'
    },
    update: {}
  });

  const pharmacies = [
    {
      id: 'pharm-ny-001',
      name: 'CityCare Pharmacy',
      normalizedName: 'citycare pharmacy',
      addressLine1: '125 W 14th St',
      city: 'New York',
      state: 'NY',
      zipCode: '10011',
      phone: '+1 212-555-0188',
      hours: 'Mon-Sat 8:00 AM - 8:00 PM',
      website: 'https://example.com/citycare',
      sourceReference: 'Mock Places Provider',
      sourceDocumentUrl: 'https://example.com/dataset',
      location: {
        latitude: 40.7380,
        longitude: -73.9970
      }
    },
    {
      id: 'pharm-ny-002',
      name: 'Hudson Health Rx',
      normalizedName: 'hudson health rx',
      addressLine1: '200 W 23rd St',
      city: 'New York',
      state: 'NY',
      zipCode: '10011',
      phone: '+1 212-555-0102',
      hours: 'Daily 9:00 AM - 7:00 PM',
      website: null,
      sourceReference: 'Mock Places Provider',
      sourceDocumentUrl: 'https://example.com/dataset',
      location: {
        latitude: 40.7443,
        longitude: -73.9958
      }
    },
    {
      id: 'pharm-ca-001',
      name: 'Golden State Pharmacy',
      normalizedName: 'golden state pharmacy',
      addressLine1: '965 Mission St',
      city: 'San Francisco',
      state: 'CA',
      zipCode: '94103',
      phone: '+1 415-555-0101',
      hours: 'Mon-Fri 8:30 AM - 6:30 PM',
      website: 'https://example.com/golden-state',
      sourceReference: 'Mock Places Provider',
      sourceDocumentUrl: 'https://example.com/dataset',
      location: {
        latitude: 37.7819,
        longitude: -122.4065
      }
    },
    {
      id: 'pharm-ca-002',
      name: 'Bayview Pharmacy',
      normalizedName: 'bayview pharmacy',
      addressLine1: '1200 Howard St',
      city: 'San Francisco',
      state: 'CA',
      zipCode: '94103',
      phone: null,
      hours: 'Mon-Sat 10:00 AM - 7:00 PM',
      website: null,
      sourceReference: 'Mock Places Provider',
      sourceDocumentUrl: 'https://example.com/dataset',
      location: {
        latitude: 37.7760,
        longitude: -122.4112
      }
    },
    {
      id: 'pharm-il-001',
      name: 'Lakeside Pharmacy',
      normalizedName: 'lakeside pharmacy',
      addressLine1: '2100 N Halsted St',
      city: 'Chicago',
      state: 'IL',
      zipCode: '60614',
      phone: '+1 312-555-0135',
      hours: 'Daily 8:00 AM - 9:00 PM',
      website: 'https://example.com/lakeside',
      sourceReference: 'Mock Places Provider',
      sourceDocumentUrl: 'https://example.com/dataset',
      location: {
        latitude: 41.9196,
        longitude: -87.6481
      }
    }
  ] as const;

  for (const pharmacy of pharmacies) {
    await prisma.pharmacy.upsert({
      where: { id: pharmacy.id },
      create: {
        id: pharmacy.id,
        name: pharmacy.name,
        normalizedName: pharmacy.normalizedName,
        addressLine1: pharmacy.addressLine1,
        city: pharmacy.city,
        state: pharmacy.state,
        zipCode: pharmacy.zipCode,
        phone: pharmacy.phone,
        hours: pharmacy.hours,
        website: pharmacy.website,
        sourceReference: pharmacy.sourceReference,
        sourceDocumentUrl: pharmacy.sourceDocumentUrl,
        location: {
          create: {
            latitude: pharmacy.location.latitude,
            longitude: pharmacy.location.longitude
          }
        }
      },
      update: {
        name: pharmacy.name,
        normalizedName: pharmacy.normalizedName,
        addressLine1: pharmacy.addressLine1,
        city: pharmacy.city,
        state: pharmacy.state,
        zipCode: pharmacy.zipCode,
        phone: pharmacy.phone,
        hours: pharmacy.hours,
        website: pharmacy.website,
        sourceReference: pharmacy.sourceReference,
        sourceDocumentUrl: pharmacy.sourceDocumentUrl,
        location: {
          upsert: {
            create: {
              latitude: pharmacy.location.latitude,
              longitude: pharmacy.location.longitude
            },
            update: {
              latitude: pharmacy.location.latitude,
              longitude: pharmacy.location.longitude
            }
          }
        }
      }
    });
  }

  await prisma.sponsoredPlacement.upsert({
    where: { pharmacyId: 'pharm-ny-002' },
    create: {
      pharmacyId: 'pharm-ny-002',
      priorityScore: 0.85,
      active: true,
      updatedBy: 'seed'
    },
    update: {
      priorityScore: 0.85,
      active: true,
      updatedBy: 'seed'
    }
  });
}

main()
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
