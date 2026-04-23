# Project Structure

This document explains how the codebase is organized and where to add new functionality without breaking boundaries.

## 1. Root Folders

- `src/`: main application source.
- `prisma/`: schema, seed scripts, and database evolution.
- `docs/`: integration and architecture references.
- `public/`: static assets.

## 2. Source Architecture

```
src
├─ config/           # validated env/public config + shared constants
├─ app/              # Next.js routes (pages + API handlers)
├─ presentation/     # UI components, stores, client HTTP adapter
├─ application/      # use-case orchestration, service container, DTOs
├─ domain/           # entities, contracts, domain services/rules
├─ infrastructure/   # Prisma repositories, provider implementations, auth/logging
├─ providers/        # provider abstractions/implementations for future modules (e.g. LLM)
├─ services/         # cross-domain service orchestration for future extensions (e.g. LLMService)
├─ shared/           # validations, API envelopes, defaults, utility helpers
└─ i18n/             # locale catalogs and translation resolver
```

## 3. Layer Responsibilities

### `app/` (route entry points)
- Should stay thin.
- Parse request/response and call application services.
- No heavy business logic.

### `presentation/`
- Visual and interaction logic only.
- No persistence logic.
- No direct provider calls.

### `application/`
- Coordinates use-cases across repositories/providers.
- Converts domain outputs into DTOs for API/UI.
- Owns dependency wiring (`application/services/container.ts`).

### `domain/`
- Core entities and rules.
- Contracts for repositories/providers.
- Must not import infrastructure adapters.

### `infrastructure/`
- Concrete implementations for domain contracts.
- External resources: Prisma, auth/session, integration event persistence.

### `shared/`
- Cross-cutting primitives: schema validation, API response envelope, app errors, utility functions.

## 4. High-Value Files

- Pharmacy use-case: `src/application/services/find-pharmacies-service.ts`
- Admin configuration use-case: `src/application/services/admin-config-service.ts`
- Service wiring: `src/application/services/container.ts`
- Ranking rules: `src/domain/services/ranking-engine.ts`
- Settings model: `src/domain/entities/platform-settings.ts`
- Validation schemas: `src/shared/validation/schemas.ts`
- Typed app errors: `src/shared/errors/app-error.ts`

## 5. API Layout

Versioned routes are under `src/app/api/v1/`.

- Public search:
  - `pharmacies/search`
  - `pharmacies/[id]`
- Admin:
  - `admin/login`
  - `admin/ranking`
  - `admin/settings`
  - `admin/pharmacies`
  - `admin/audit`
- Integration hooks:
  - `integrations/hooks/search`

## 6. Extension Guidance

### Add a new external provider
1. Add/extend contract in `domain/providers/...`.
2. Implement adapter in `infrastructure/providers/...`.
3. Inject implementation in `application/services/container.ts`.
4. Keep API contract stable at `/api/v1` unless you intentionally version.

### Add a new domain rule
1. Add or update a domain service in `domain/services/...`.
2. Cover behavior with unit tests first.
3. Reuse it from application service orchestration.

### Add UI settings
1. Update `PlatformSettings` entity.
2. Update Zod schema in `shared/validation/schemas.ts`.
3. Update persistence repository mapping.
4. Expose through admin settings route + page.
