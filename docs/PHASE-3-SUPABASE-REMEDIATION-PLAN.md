# Phase 3 — Supabase Authentication and Persistence Remediation

**Status:** Design and code-contract review only  
**Working branch:** `phase-1/audit-and-foundation`  
**Database changes:** None applied  
**Production data:** Not accessed or modified

## Why this phase is blocked from implementation

The repository has a real Supabase Auth client, but the frontend and database schema do not agree on the role vocabulary or profile lifecycle. Several tables have RLS enabled without policies. The current client also has a local-demo identity path that must not be confused with authenticated cloud accounts.

These are authorization-boundary issues. Adding permissive policies or guessing how existing rows should be owned would risk cross-user data exposure. The next implementation step must be based on an agreed ownership model and tested against a non-production Supabase project.

## Confirmed contract mismatches

| Area | Frontend contract | Migration contract | Risk |
|---|---|---|---|
| Roles | `student`, `instructor`, `admin` | `student`, `educator`, `engineer`, `admin` | Valid database roles may be downgraded to `student` during hydration |
| Profiles | Signup immediately fetches `profiles` | No auth-user profile trigger in the inspected migration | Signup can create an Auth user without a corresponding profile |
| Ownership | Workspace features expect user-scoped records | Several child tables use `project_id` but have no RLS policy | Reads/writes may fail or become unsafe if policies are loosened |
| Topology persistence | Earlier sync code references `saved_topologies` | Migration creates `topologies` | Cloud topology persistence can fail due to table mismatch |
| Local demo | Browser-stored synthetic profile | Supabase Auth is a separate identity system | Demo identity must never authorize cloud access |

## Required decisions before SQL changes

1. **Role vocabulary:** choose one canonical set. Do not silently map `engineer` or `educator` to a privileged frontend role. Admin and instructor/educator assignment must be controlled by trusted server-side/database administration, not a signup form or browser state.
2. **Profile provisioning:** choose a database trigger or a trusted server-side provisioning flow. The profile's `id` must come from `auth.users.id`; never accept a client-supplied owner ID.
3. **Project ownership:** every project must have a non-null `user_id` or a clearly defined organization/team owner. Child records must inherit access through their parent project.
4. **RLS policy model:** for child tables, authorize through an `EXISTS` check against `projects` where `projects.id = child.project_id` and `projects.user_id = auth.uid()`. For allocations, ownership must be checked through the referenced network and its project. Add both `USING` and `WITH CHECK` rules where appropriate.
5. **Topology persistence:** standardize on `topologies` unless an explicit migration renames the table. Use the authenticated Supabase client so RLS sees the user's JWT.
6. **Local mode:** keep local demo data isolated in browser storage. Do not copy local demo identities or records into cloud tables automatically.

## Proposed implementation sequence

### 3.1 Contract tests and role normalization
- Add a shared role contract and tests for every database role.
- Reject unknown roles rather than silently granting or implying privileges.
- Remove role selection from public signup; new cloud accounts start as the least-privileged role.

### 3.2 Profile provisioning
- Add an idempotent profile provisioning mechanism.
- Handle email-confirmation flows where signup returns no active session.
- Add tests for duplicate signup, missing profile, and retry behavior.

### 3.3 RLS migration
- Write an additive migration for missing child-table policies.
- Include ownership checks for SELECT, INSERT, UPDATE, and DELETE.
- Include explicit policies for profiles, projects, topologies, inventory, IPAM networks, IP allocations, VLANs, versions, lab attempts, and progress.
- Test with two separate authenticated users and verify that neither can read or mutate the other's records.

### 3.4 Persistence adapters
- Align all table names and column names with the migration.
- Pass the active authenticated user's JWT; never use a service-role key in browser code.
- Define offline/local behavior and cloud sync conflict handling explicitly.

### 3.5 Verification before production
- Apply the migration only to a disposable/non-production Supabase project first.
- Run positive and negative RLS tests with separate accounts.
- Verify signup, email confirmation, login, logout, profile hydration, and cross-user isolation.
- Prepare rollback instructions before any production migration.

## Explicit safety boundary

This document does not authorize a database migration. No Supabase project has been modified. Do not run SQL against production or add broad `USING (true)` policies to make the UI appear functional. The correct behavior is to fail closed until ownership rules are proven.
