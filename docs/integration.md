# Integration Contract (API v1)

This document defines how external systems can consume FindMyPharmacy in phase 1 and how the contract evolves safely.

## 1. Versioning Strategy

- Current version: `/api/v1`
- Breaking changes must be released in a new version path (`/api/v2`).
- Existing version remains stable for current consumers.

## 2. Standard Response Envelope

All endpoints return:

```json
{
  "success": true,
  "data": {},
  "error": null,
  "meta": {
    "version": "v1",
    "timestamp": "2026-04-23T00:00:00.000Z",
    "requestId": "..."
  }
}
```

When `success=false`, `error` is populated with:
- `code`: stable machine-friendly code
- `message`: human-readable summary
- `details` (optional): validation or trace details

## 3. Public Endpoints

### `GET /api/v1/health`

Returns operational status for smoke checks and container health checks.

### `POST /api/v1/pharmacies/search-by-zip`

Input:

```json
{
  "zipCode": "10011",
  "radiusMiles": 25
}
```

### `POST /api/v1/pharmacies/search-by-location`

Input:

```json
{
  "latitude": 40.7411,
  "longitude": -73.9897,
  "radiusMiles": 25
}
```

Data payload includes normalized list items:
- `id`
- `placeId`
- `name`
- `address`
- `latitude`
- `longitude`
- `distanceMiles`
- `phone`
- `website`
- `openingHours`
- `isSponsored`
- `source`
- `prioritized`
- `mapUrl`
- `contactUrl`
- `detailUrl`

### `GET /api/v1/pharmacies/:id`

Returns full pharmacy detail for direct UI rendering or third-party consumption.

## 4. Admin Endpoints

- `POST /api/v1/admin/login`
- `DELETE /api/v1/admin/login`
- `GET /api/v1/admin/ranking`
- `PUT /api/v1/admin/ranking`
- `GET /api/v1/admin/settings`
- `PUT /api/v1/admin/settings`
- `GET /api/v1/admin/pharmacies`
- `PATCH /api/v1/admin/pharmacies/:id/sponsored`
- `GET /api/v1/admin/audit`

Current auth uses HTTP-only cookie session and is designed to evolve to token/api-key models.

## 5. Error Codes You Can Depend On

Search/admin flows may return:
- `INVALID_INPUT`
- `UNAUTHORIZED`
- `ZIP_NOT_FOUND`
- `SEARCH_TYPE_DISABLED`
- `OUTSIDE_US_GEO`
- `PHARMACY_NOT_FOUND`
- `INVALID_WEIGHTS`
- `UNEXPECTED_ERROR`

These are stable contract-level codes and should drive client behavior.

## 6. Integration Hooks and Events

### Inbound hook
- `POST /api/v1/integrations/hooks/search`

### Internal outbound event abstraction
- `IntegrationEventPublisher` in domain layer.
- Current concrete implementation persists events for audit/sync traceability.

This allows future fan-out to webhooks/queues without changing business services.

## 7. CORS and Environment

- Allowed origins are configured by `ALLOWED_ORIGINS`.
- Response headers include CORS metadata and `X-API-Version`.
- Keep environments isolated with `.env` and `.env.production`.

## 8. External App Embedding / Reuse

The application is prepared to operate as:
- full standalone web app (`app + api`)
- API backend consumed by another frontend
- integration module connected to an existing healthcare platform

Because DTOs, schema validation, and providers are decoupled, consumers can migrate incrementally without deep rewrites.
