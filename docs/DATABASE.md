# NET-LAB — PostgreSQL & Supabase Database Architecture

**Database:** PostgreSQL / Supabase  
**Current implementation:** Supabase Auth integration plus local-first workspace storage  
**Status:** Cloud workspace persistence is not implemented

## Source of truth

The checked-in schema is defined by ordered migrations:

1. `supabase/migrations/001_initial_schema.sql` — base tables and initial RLS.
2. `supabase/migrations/002_auth_profile_provisioning.sql` — Auth-to-profile provisioning, missing-profile backfill, and profile-column write restrictions.
3. `supabase/migrations/003_project_child_rls.sql` — project-owner policies for child tables and read-only client access to lab scores/progress.

These migrations are committed source only. They have **not** been applied to a Supabase project in this work session. Apply them first to a disposable staging project and complete the verification plans in the Phase 3.2 and Phase 3.3 documents.

## Actual tables

| Table | Purpose | Ownership |
|---|---|---|
| `profiles` | Auth-linked identity, display name, application role | `id = auth.users.id`; user reads own row, may update only `full_name` |
| `projects` | Workspace projects | `user_id` |
| `topologies` | Saved network topology JSON | `user_id`; linked project must belong to same user |
| `device_inventory` | Devices attached to a project | Parent project's `user_id` |
| `ipam_networks` | IPAM network definitions | Parent project's `user_id` |
| `ip_allocations` | Addresses allocated within an IPAM network | Ownership inherited through network → project; optional device must share project |
| `vlans` | VLAN definitions | Parent project's `user_id` |
| `project_versions` | Project snapshots | Parent project's `user_id` |
| `lab_attempts` | Lab completion and score records | User-owned; browser client read-only |
| `user_progress` | Learning streaks, skills, and achievements | User-owned; browser client read-only |

The current schema does **not** define `saved_topologies`, `quiz_attempts`, `user_achievements`, or `activity_logs`. Topologies are stored in `public.topologies`.

## Role contract

Database roles allowed by migration 001 are `student`, `educator`, `engineer`, and `admin`. The application role contract uses `student`, `instructor`, `engineer`, and `admin`; the known database alias `educator` is normalized to `instructor`. Unknown roles are rejected during profile hydration.

New accounts are provisioned as `student`, regardless of role metadata sent by the client. Browser users cannot update their own role. Role assignment must happen through a trusted administrative/server-side process.

The application `admin` role does not automatically bypass RLS or grant cross-user database access.

## Auth and profile lifecycle

- Supabase Auth handles email/password identity.
- Migration 002 creates a `profiles` row after a new Auth user is inserted.
- The trigger copies the display name only; it never trusts a metadata role.
- Existing Auth users missing a profile are backfilled as `student`; existing profile rows and roles are preserved.
- Auth email/display-name changes are synchronized to the profile by a separate trigger.
- Users can read their own profile and update only `full_name`.

## Row-Level Security

RLS is enabled on the schema's application tables. Migrations 002 and 003 complete the relevant policies and privileges:

- Project-owned child records are accessible only through an owned parent project.
- Cross-project topology links and IP allocation/device references are rejected.
- Lab attempts and user progress are readable only by their owner; browser clients cannot insert or modify these records until a trusted server-side scoring path exists.
- Do not use SQL Editor as the only RLS test: the database owner can bypass RLS. Verify with separate authenticated test users in staging.

## Current client persistence behavior

The frontend currently stores topologies, projects, inventory, IPAM, VLAN plans, notes, labs, and progress in browser `localStorage`. Supabase Auth configuration does not enable cloud synchronization. Data does not automatically move between devices or browsers.

The invalid client request to a non-existent `saved_topologies` table has been removed. Do not reintroduce direct PostgREST writes using the anon key as a substitute for authenticated persistence.

## Staging rollout

1. Create a disposable Supabase project.
2. Apply migrations 001, 002, and 003 in order.
3. Create at least two test users and separate projects.
4. Run all positive and negative tests in [Phase 3.2](./PHASE-3.2-PROFILE-PROVISIONING.md) and [Phase 3.3](./PHASE-3.3-RLS-AND-TENANT-ISOLATION.md).
5. Confirm GitHub Actions quality checks are green.
6. Only then prepare a separately reviewed production rollout.

Never put a Supabase service-role key in a `VITE_*` variable or browser bundle.
