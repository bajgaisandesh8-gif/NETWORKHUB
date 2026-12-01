# NETWORKHUB / NET-LAB — Phase 1 Engineering Audit

**Audit date:** 2026-12-01  
**Repository:** https://github.com/bajgaisandesh8-gif/NETWORKHUB  
**Audited baseline:** `main` at `c77c827b54c988967cb5abcd0f072bed642d3f92`  
**Working branch:** `phase-1/audit-and-foundation`

## Executive summary

NET-LAB is a substantial React + TypeScript networking education and simulation application, not an empty starter project. It already contains topology design, packet-flow simulation, diagnostics, subnet/VLSM tools, protocol references, labs, quizzes, a simulated CLI, project workspace modules, and a Supabase integration layer. Replacing it wholesale would discard useful domain logic.

The primary issue is not a lack of features. It is the gap between the advertised full-stack/cloud behavior and what the current code demonstrably guarantees. The project needs a reliable local-first contract, real authentication boundaries, coherent persistence, API hardening, and deployment verification before adding more features.

## Confirmed findings

### P0 — Security and trust boundaries

1. **Demo authentication is not real authentication.** When Supabase is not configured, `AuthService.login()` delegates to a local sign-in path that accepts an arbitrary email and creates a browser-stored profile. The UI labels this as demo mode, but all screens and protected-looking features must treat it as non-secure demo identity only. Never use this mode to protect private data or grant privileges.
2. **Generated network configuration embeds a weak hard-coded credential.** `src/pages/ToolsPage.tsx` emits a fixed password value in generated device configuration. This must be removed; generated examples should use an explicit operator-supplied placeholder or a clearly marked secret-injection placeholder and must never imply a shared default credential is safe.
3. **The Express API has permissive cross-origin behavior.** `server.ts` enables unrestricted CORS. Production should use an explicit allowlist, with development behavior separated.
4. **The API has no visible request schema validation or rate limiting.** JSON parsing is capped at 10 MB, but individual routes mostly trust request-body shapes and several catch blocks return raw exception messages. Add bounded schemas, sensible payload limits, and rate limiting for exposed endpoints.
5. **Error responses may disclose implementation details.** The error middleware returns `err.message` to clients even for unexpected server errors. Production responses should be generic and correlate to server-side logs without exposing internals.
6. **The cybersecurity area must remain an isolated educational simulator.** Any future scanning, packet generation, exploitation, or device-control capability must not silently operate against real third-party networks. Default behavior should use synthetic topology data or explicitly scoped lab fixtures. Pause for owner confirmation before any action that could affect a real network or external system.

### P1 — Data and authentication consistency

1. **Database schema and client role types disagree.** The migration allows `student`, `educator`, `engineer`, and `admin`; the frontend type uses `student`, `instructor`, and `admin`. This can silently downgrade valid database roles to student in profile hydration.
2. **Several RLS-enabled tables have no corresponding policies in the inspected migration.** Device inventory, IPAM networks, IP allocations, VLANs, and project versions have RLS enabled but no policies are defined in this migration. These operations will be inaccessible to normal authenticated clients until ownership rules are designed and tested.
3. **Signup/profile provisioning needs verification.** The client expects a `profiles` row immediately after signup, but the inspected migration does not define an auth-user trigger to create one. Signup may therefore create an auth user but fail profile hydration.
4. **Persistence is primarily browser-local.** The workspace, projects, progress, and notes use localStorage. The inspected topology sync calls a `saved_topologies` table, while the migration defines `topologies`; it also does not visibly attach the active user token. Cloud sync should not be presented as working until the table contract, identity, RLS, and conflict behavior are aligned.
5. **Browser storage is not a multi-user database.** Local-first mode is valid for a personal/demo workspace, but its data is device/browser-specific and can be cleared by the browser. The UI and documentation should communicate this accurately.

### P1 — Runtime and deployment

1. **The server ignores the configured port.** `server.ts` hardcodes port 3000 despite `PORT` being documented and present in `.env.example`.
2. **The current server entry is a long-running Express process.** The repository has no `vercel.json` or Vercel function adapter in the inspected tree. The existing Vercel homepage URL alone does not prove the Express API is deployed; static frontend hosting and API hosting need to be checked separately.
3. **Vercel account lookup did not return a matching project or deployment.** The current connected Vercel workspace returned no project matching this repository/name, so deployment ownership/settings cannot yet be verified through that connection.
4. **Documentation has stale repository instructions.** README clone instructions point to a different repository and creator URL; the project is actually `bajgaisandesh8-gif/NETWORKHUB`.
5. **CI installs with `npm install` despite a Bun lockfile and no npm lockfile in the tree.** Reproducible dependency installation should use one committed lockfile/package manager consistently. The workflow currently runs a TypeScript check and build but no behavioral tests.

## Phase plan

### Phase 1 — Audit and foundation (current)
- Record findings and establish a safe feature branch.
- Verify dependency manager, TypeScript settings, build output, app routes, and current hosting contract.
- Establish tests for pure networking calculations and simulation logic.
- Keep `main` unchanged; deliver changes through a reviewable pull request.

### Phase 2 — Reliability
- Fix server port/configuration handling.
- Make API validation and error responses consistent.
- Add tests for subnetting, VLSM, routing, packet simulation, and diagnostics.
- Correct broken imports, state synchronization, and obvious UX failures found during runtime testing.

### Phase 3 — Authentication and persistence
- Decide and document local-demo versus cloud-account behavior.
- Align role enums, profile provisioning, table names, and RLS policies.
- Ensure user-owned records cannot be read or modified across accounts.
- Do not introduce or expose service-role credentials in browser code.

### Phase 4 — Networking lab quality
- Improve topology editing, packet journey explanations, diagnostic evidence, and safe terminal simulation.
- Clearly label simulated output and sample data.
- Keep any real-world network interaction disabled by default and require a separately reviewed, authorized scope before enabling it.

### Phase 5 — Security, accessibility, and UX
- Add input boundaries, secure defaults, keyboard/accessibility checks, reduced-motion behavior, responsive testing, and useful empty/error states.
- Replace unsafe configuration examples with secret placeholders and warnings.
- Keep cybersecurity content defensive and educational.

### Phase 6 — Release and live deployment
- Run the full test, type-check, and production build pipeline.
- Verify frontend and API endpoints independently.
- Deploy a preview first, inspect logs and smoke tests, then promote to production only after the deployment target and release path are confirmed.
- Do not merge to `main` or change production routing without explicit approval.

## Operating rules

- Preserve existing working features; prefer small, reviewable changes.
- Never commit API keys, service-role keys, passwords, tokens, or private user data.
- Never claim a scan, test, build, sync, or deployment succeeded unless it was actually run and verified.
- Do not run intrusive actions against public IPs, third-party networks, or systems outside an explicitly authorized lab.
- Ask before destructive database changes, production migrations, live network changes, or production deployment/promotion.
