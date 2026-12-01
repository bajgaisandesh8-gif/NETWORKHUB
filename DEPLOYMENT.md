# NET-LAB Deployment Guide

NET-LAB is a Vite frontend served by an Express process. The production server serves the frontend from `public/` and exposes the REST API under `/api`. Deploy it as a Node.js service (for example, a container or compatible Node host). A static-only hosting configuration is insufficient for the Express API.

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

1. Review `supabase/migrations/001_initial_schema.sql`, `002_auth_profile_provisioning.sql`, and `003_project_child_rls.sql`.
2. Apply migrations 001–003 to a disposable non-production Supabase project in order.
3. Test profile creation, email-confirmation flow, role-column restrictions, project ownership, and cross-user access with separate test accounts.
4. Do not run schema changes against production until staging verification and a rollback plan have been reviewed.

Supabase Auth and workspace data persistence are separate: workspace data is still stored in browser localStorage and is not cloud-synchronized. See [the Phase 3 Supabase remediation plan](./docs/PHASE-3-SUPABASE-REMEDIATION-PLAN.md), [profile provisioning](./docs/PHASE-3.2-PROFILE-PROVISIONING.md), and [tenant isolation](./docs/PHASE-3.3-RLS-AND-TENANT-ISOLATION.md). Do not assume cloud workspace modules are production-ready until those checks pass and a cloud persistence implementation is separately delivered.

## Build and run

```bash
npm ci
npm run lint
npm test
npm run build
npm start
```

The frontend bundle is written to `public/` (Vercel's static asset directory). The Express server bundle is written separately to `server-dist/` so it is not exposed by the static file server.

## Docker

```dockerfile
FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .
RUN npm run build

FROM node:22-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/package.json ./package.json
COPY --from=build /app/public ./public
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

## Vercel

The repository includes a root-level `server.ts` Express entry point. Vercel supports Express applications and serves static assets from `public/**`; Express `express.static()` is not the static-asset delivery path on Vercel. The Vite build is configured to emit the frontend into `public/`, while keeping its source manifest in `static/`.

- Build command: `npm run build`
- Framework: Express (auto-detected or pinned in `vercel.json`)
- Static assets: generated into `public/`
- Function include files: `public/**` for the SPA fallback
- Preview target: use the feature branch and verify the resulting preview URL before release

**Current deployment blocker (2026-12-01):** The connected Vercel account exposes the `SANDESH` Hobby team but no linked project for this repository. An isolated `networkhub-phase1-preview` deployment was attempted from `phase-1/audit-and-foundation` with target `preview`; Vercel returned HTTP 403 because this account cannot create a project. The repository's latest commit status also reports a failed Vercel check whose target indicates a Hobby build-rate-limit restriction. No project, deployment, domain, or production setting was created or changed. The GitHub Actions workflow was not observed running for the latest documentation commit, so the latest tree still needs a fresh green CI run. Resume deployment when the account has project-creation/build capacity or the repository is linked to an existing project.
