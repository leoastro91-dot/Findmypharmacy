# FindMyPharmacy

FindMyPharmacy es una plataforma web orientada al mercado de Estados Unidos para localizar farmacias cercanas y consultar médicos registrados, con arquitectura preparada para crecimiento por fases, integración con sistemas externos y despliegue en Docker.

## 1. Qué hace el proyecto

### Objetivo general
- Permitir búsquedas rápidas y confiables de farmacias por ZIP code o geolocalización.
- Priorizar resultados con lógica de marketplace (proximidad + patrocinio + calidad de datos).
- Exponer APIs estables para consumo de frontend y de integraciones externas.
- Mantener base técnica lista para evolucionar a medicamentos, médicos e integraciones avanzadas.

### Estado funcional actual
- `Farmacias`: funcional (búsqueda por ZIP, ubicación actual, detalle, ranking configurable, mapa).
- `Médicos`: funcional (búsqueda por ZIP o nombre usando NPPES público).
- `Medicamentos`: visible como módulo en fase futura (coming soon).
- `Admin + Settings`: funcional para ranking, patrocinio, configuración operativa y auditoría.
- `i18n`: funcional (English, Español, Français, Português).

## 2. Funcionalidades principales

### 2.1 Búsqueda de farmacias
- Búsqueda por ZIP code de EE. UU.
- Búsqueda por ubicación actual del navegador.
- Resultados normalizados con distancia, etiquetas de patrocinio y enlaces de mapa/contacto.
- Página de detalle de farmacia.
- Mapa en resultados con estrategia resiliente:
  - `Google Static Maps` cuando hay key pública válida.
  - fallback automático a `OpenStreetMap embed` si falla Google o la key no es usable.

### 2.2 Ranking marketplace configurable
Motor de score con pesos configurables desde admin:
- `distanceWeight`
- `sponsorPriorityWeight`
- `dataQualityWeight`
- `sponsorInfluenceRadius`

Regla conceptual:
- `finalScore = weighted(distanceScore, sponsorPriorityScore, dataQualityScore)`

También soporta:
- orden por defecto (`score_desc` / `distance_asc`)
- regla de desempate (`distance_then_quality` / `quality_then_distance`)

### 2.3 Módulo de médicos
- Fuente: `NPPES NPI Registry` (API pública).
- Búsqueda por ZIP: `GET /api/v1/doctors/by-zip`
- Búsqueda por nombre: `GET /api/v1/doctors/by-name`

### 2.4 Panel admin y settings
- Login admin por credenciales de entorno.
- Sesión HTTP-only cookie firmada (`HMAC SHA-256`).
- Gestión de:
  - ranking
  - farmacias patrocinadas
  - settings centrales del módulo
  - auditoría de cambios

## 3. Arquitectura técnica

### 3.1 Estilo arquitectónico
Clean Architecture + SOLID con separación estricta por capas:

- `presentation`: UI, componentes, estado cliente, interacción.
- `application`: casos de uso, orquestación, DTOs y mappers.
- `domain`: entidades, reglas y contratos (interfaces).
- `infrastructure`: adapters concretos (DB, providers externos, auth, logging).

### 3.2 Principios aplicados
- Lógica de negocio desacoplada de la UI.
- Contratos de entrada/salida tipados con DTO + Zod.
- Providers intercambiables por inyección en contenedor.
- Repositorios desacoplados por interfaces de dominio.
- Errores estandarizados por códigos de negocio.

### 3.3 Flujo de una búsqueda de farmacia
1. Frontend envía request a endpoint versionado (`/api/v1/...`).
2. API valida input con Zod.
3. Servicio de aplicación ejecuta caso de uso (`FindPharmaciesService`).
4. Resuelve coordenadas (ZIP geocoder o coords directas).
5. Consulta provider de farmacias.
6. Aplica ranking con patrocinio y calidad.
7. Guarda cache, traza de búsqueda y evento de integración.
8. Devuelve respuesta estándar para frontend/integraciones.

### 3.4 Cadena de providers de farmacias (resiliente)
Resolución en `src/application/services/container.ts`:
- Primario según `PHARMACY_PROVIDER`:
  - `google` -> Google Maps/Places
  - `webhook` -> Webhook externo
  - `mock` -> dataset local
- Fallbacks automáticos:
  - `NominatimPharmacyProvider` (OSM)
  - `MockUsPharmacyProvider`

Esto evita que la app se rompa si un proveedor externo falla.

## 4. Estructura del proyecto

```text
FindMyPharmacy/
├─ src/
│  ├─ app/                  # Rutas web y API (Next.js App Router)
│  ├─ presentation/         # Componentes UI, stores, hooks cliente
│  ├─ application/          # Servicios de casos de uso, DTOs, mappers
│  ├─ domain/               # Entidades, contratos, reglas de negocio
│  ├─ infrastructure/       # Prisma, providers, auth, logging, adapters
│  ├─ shared/               # Validación, errores, utilidades, respuestas API
│  ├─ config/               # Env validation, constantes, config pública
│  ├─ i18n/                 # Catálogos de traducción y resolver
│  ├─ providers/llm/        # Providers LLM (OpenAI/Gemini) base
│  └─ services/llm/         # Servicio LLM para evolución futura
├─ prisma/                  # schema, seed
├─ docs/                    # documentación adicional
├─ docker-compose.yml       # entorno docker general
├─ docker-compose.prod.yml  # entorno docker de producción local
├─ Dockerfile
└─ README.md
```

## 5. Stack tecnológico

- Frontend: Next.js 15 + React 19 + TypeScript
- Backend: Next.js Route Handlers (`/api/...`)
- Estado cliente: Zustand
- Validación: Zod
- Persistencia: Prisma ORM
- Base de datos: PostgreSQL 16
- Estilos: Tailwind CSS
- Pruebas: Vitest
- Contenedores: Docker + Docker Compose

## 6. Modelo de datos (Prisma)

Entidades principales:
- `Pharmacy`, `PharmacyLocation`
- `SponsoredPlacement`
- `RankingConfig`
- `PlatformSettings`
- `SearchResultCache`
- `UserSearch`
- `AdminUser`, `AuditLog`
- `IntegrationConfig`, `ExternalSyncLog`
- `MedicationRecord` (preparado para fase futura)
- `DoctorRecord` (estructura de soporte)

Archivo: `prisma/schema.prisma`.

## 7. Variables de entorno

Usa `.env.example` como plantilla base.

### Variables clave
- Core app:
  - `NODE_ENV`, `APP_NAME`, `APP_URL`
- DB:
  - `DATABASE_URL`, `DIRECT_URL`
- Farmacias:
  - `PHARMACY_PROVIDER`
  - `GOOGLE_MAPS_SERVER_API_KEY`
  - `PHARMACY_WEBHOOK_URL`, `PHARMACY_WEBHOOK_API_KEY`, `PHARMACY_WEBHOOK_TIMEOUT_MS`
  - `NOMINATIM_CONTACT_EMAIL`
- Mapa frontend:
  - `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY`
- Conectores/API keys:
  - `API_KEYS`
- Doctores:
  - `NPPES_BASE_URL`, `NPPES_MAX_RESULTS`
- Admin:
  - `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_SESSION_SECRET`
- i18n/config:
  - `DEFAULT_LOCALE`, `SUPPORTED_LOCALES`, `ALLOWED_ORIGINS`
- LLM (estructura futura):
  - `OPENAI_API_KEY`, `GEMINI_API_KEY`, `OPENAI_MODEL`, `GEMINI_MODEL`, `LLM_PROVIDER`

Validación estricta en arranque:
- `src/config/env.ts`
- `src/config/public-env.ts`

## 8. Ejecución del proyecto

### 8.1 Local (sin Docker)

```bash
npm install
npm run prisma:generate
npm run dev
```

App: `http://localhost:3000`

### 8.2 Docker (modo estándar)

```bash
docker compose up --build
```

Servicios:
- app: `http://localhost:3000`
- db: PostgreSQL

### 8.3 Docker (modo prod local)

```bash
docker compose --env-file .env.production -f docker-compose.prod.yml up --build -d
```

Notas:
- `docker-compose.prod.yml` carga `.env.production` y luego `.env`.
- `migrate` ejecuta `prisma db push` + `seed` antes de levantar `app`.

## 9. Endpoints API

Base versionada: `/api/v1`

### 9.1 Salud
- `GET /api/v1/health`
- Legacy: `GET /api/health`

### 9.2 Farmacias públicas (frontend app)
- `POST /api/v1/pharmacies/search-by-zip`
- `POST /api/v1/pharmacies/search-by-location`
- `POST /api/v1/pharmacies/search`
- `GET /api/v1/pharmacies/[id]`

### 9.3 Farmacias con API key (estilo conector)
- `GET /api/v1/pharmacies/by-zip?zip=...&radius=...`
- `GET /api/v1/pharmacies/by-name?name=...&zip=...&radius=...`

Header requerido:
- `Authorization: Bearer <API_KEY>`

### 9.4 Doctores públicos
- `GET /api/v1/doctors/by-zip?zip=...&radius=...`
- `GET /api/v1/doctors/by-name?name=...&zip=...&radius=...`

### 9.5 Admin (cookie session)
- `POST /api/v1/admin/login`
- `DELETE /api/v1/admin/login`
- `GET /api/v1/admin/ranking`
- `PUT /api/v1/admin/ranking`
- `GET /api/v1/admin/settings`
- `PUT /api/v1/admin/settings`
- `GET /api/v1/admin/pharmacies`
- `PATCH /api/v1/admin/pharmacies/[id]/sponsored`
- `GET /api/v1/admin/audit`

### 9.6 Integración futura
- `POST /api/v1/integrations/hooks/search`

## 10. Contrato de respuesta

La API usa envelope estándar:

```json
{
  "success": true,
  "data": {},
  "error": null,
  "meta": {
    "version": "v1",
    "timestamp": "2026-01-01T00:00:00.000Z",
    "requestId": "..."
  }
}
```

Implementación: `src/shared/api/response.ts`.

## 11. Frontend y distribución UI

Rutas principales:
- `/` Home (CTA principal + tarjetas módulos)
- `/find-pharmacy` buscador y resultados
- `/find-pharmacy/[id]` detalle farmacia
- `/doctors` módulo médicos funcional
- `/medications` coming soon
- `/admin`, `/admin/login`, `/admin/settings`

Componentes clave:
- `SearchPanel`
- `PharmacyResults`
- `PharmacyResultsMap`
- `PharmacyCard`
- `Header` + `LanguageSelector`

Estado cliente:
- `src/presentation/store/search-store.ts`
- `src/presentation/store/language-store.ts`

## 12. Internacionalización

Idiomas activos:
- `en`, `es`, `fr`, `pt`

Catálogos:
- `src/i18n/locales/*.ts`

Resolver:
- `src/i18n/index.ts`
- hook cliente `src/presentation/hooks/use-i18n.ts`

## 13. Seguridad y controles

- Variables sensibles no expuestas al frontend.
- Validación de input en endpoints con Zod.
- API keys para endpoints de conector (`requireApiKey`).
- Sesión admin por cookie HTTP-only firmada.
- CORS por entorno con `ALLOWED_ORIGINS`.
- Códigos de error estables para clientes.

## 14. Pruebas y smoke

Pruebas unitarias/integración ligera:
- `npm test`

Smoke de health:
- `npm run smoke:health`

Healthcheck Docker:
- `GET /api/v1/health`

Suites incluidas:
- ranking engine
- env validation
- schemas de validación
- i18n messages
- mapper de farmacias

## 15. Preparación para futuras fases

Ya preparado técnicamente para:
- ampliar módulo de medicamentos con fuentes estructuradas oficiales
- evolución de autenticación inter-sistemas (tokens/API keys dedicadas)
- nuevos providers de farmacias/doctores
- integración bidireccional con apps externas
- uso progresivo de LLMs sin acoplarlos al core de farmacias

## 16. Documentación complementaria

- `docs/integration.md`
- `docs/PROJECT_STRUCTURE.md`

## 17. Licencia / uso

Proyecto interno de implementación técnica de referencia. Ajustar políticas de seguridad, cumplimiento y gobernanza antes de uso productivo en entornos regulados.

