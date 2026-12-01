# NET-LAB Deployment Guide

NET-LAB is a Vite frontend served by an Express process. The production server serves the frontend from `dist/` and exposes the REST API under `/api`. Deploy it as a Node.js service (for example, a container or compatible Node host). A static-only hosting configuration is insufficient for the Express API.

## Environment variables

Set these in the hosting provider's secret/environment settings:

```env
NODE_ENV=production
PORT=3000
APP_URL=https://your-production-domain.example
CORS_ORIGINS=https://your-production-domain.example
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-public-anon-key
```

Add preview origins to `CORS_ORIGINS` only when they are intended to access the API. Use a comma-separated exact-origin allowlist.

Optional server-only integrations:

- `GEMINI_API_KEY`: server-side AI integration only.
- `SUPABASE_SERVICE_ROLE_KEY`: server-only and must never be exposed to browser code or committed.

## Database setup

1. Review `supabase/migrations/001_initial_schema.sql` and the current RLS policies.
2. Apply migrations to a non-production Supabase project first.
3. Test signup/profile creation and cross-user access with separate test accounts.
4. Do not run schema changes against production until the migration and rollback plan has been reviewed.

The current migration and client persistence contracts are under remediation. Do not assume all cloud workspace modules are production-ready until those checks pass.

## Build and run

```bash
bun install --frozen-lockfile
bun run lint
bun run test
bun run build
bun run start
```

The frontend bundle is written to `dist/`. The Express server bundle is written separately to `server-dist/` so it is not exposed by the static file server.

## Docker

```dockerfile
FROM oven/bun:1 AS build
WORKDIR /app
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile
COPY . .
RUN bun run build

FROM node:22-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/package.json ./package.json
COPY --from=build /app/dist ./dist
COPY --from=build /app/server-dist ./server-dist
EXPOSE 3000
CMD ["npm", "start"]
```

Provide the production environment variables through the container platform. Do not bake secrets into the image.

## Release checklist

- TypeScript check, unit tests, and production build pass.
- API health endpoint responds at `/api/health`.
- Frontend routes load directly after refresh.
- CORS allowlist contains only intended origins.
- Supabase RLS and profile provisioning have been verified if cloud auth is enabled.
- Preview deployment and API smoke tests pass before production promotion.
