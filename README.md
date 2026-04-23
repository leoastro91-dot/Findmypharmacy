# FindMyPharmacy

Aplicación web (Next.js + TypeScript) para búsqueda de farmacias en Estados Unidos por ZIP code o ubicación actual.

## Setup rápido

1. Copia variables de entorno:

```bash
cp .env.example .env
```

2. Completa tus claves reales:
- `GOOGLE_MAPS_SERVER_API_KEY`
- `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY`
- `OPENAI_API_KEY`
- `GEMINI_API_KEY`
- credenciales admin (`ADMIN_EMAIL`, `ADMIN_PASSWORD`)

3. Levanta con Docker:

```bash
docker compose up --build
```

4. Abre:
- App: `http://localhost:3000`
- Health: `http://localhost:3000/api/v1/health`

## Variables obligatorias

El proyecto valida entorno al iniciar y falla si falta una variable crítica.

Variables mínimas:
- `NODE_ENV`
- `APP_NAME`
- `APP_URL`
- `DATABASE_URL`
- `DIRECT_URL`
- `GOOGLE_MAPS_SERVER_API_KEY`
- `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY`
- `OPENAI_API_KEY`
- `GEMINI_API_KEY`
- `OPENAI_MODEL`
- `GEMINI_MODEL`
- `LLM_PROVIDER`
- `ADMIN_EMAIL`
- `ADMIN_PASSWORD`
- `DEFAULT_LOCALE`
- `SUPPORTED_LOCALES`

## Endpoints principales (v1)

- `GET /api/v1/health`
- `POST /api/v1/pharmacies/search-by-zip`
- `POST /api/v1/pharmacies/search-by-location`
- `GET /api/v1/pharmacies/:id`

## Notas de arquitectura

- Config centralizada:
  - `src/config/env.ts`
  - `src/config/public-env.ts`
  - `src/config/constants.ts`
- Google Maps desacoplado:
  - `src/infrastructure/providers/google-maps-provider.ts`
- Base preparada para LLMs:
  - `src/providers/llm/OpenAIProvider.ts`
  - `src/providers/llm/GeminiProvider.ts`
  - `src/services/llm/LLMService.ts`
