# Phase 3.3 — Tenant isolation and trusted progress writes

**Working branch:** `phase-3.2/profile-provisioning`  
**Database changes applied:** No  
**Production data accessed:** No

## Findings

The initial schema enabled RLS on all application tables, but several tables had no policies. RLS-enabled tables with no matching policy are inaccessible to ordinary client roles, which breaks expected CRUD operations. Simply adding broad access would be unsafe because most child records inherit ownership through a parent project.

The original lab-attempt and user-progress policies also allowed users to write their own scores and achievements directly. Ownership is not enough to make client-submitted scores trustworthy.

## Migration 003

`supabase/migrations/003_project_child_rls.sql`:

- Adds project-owner policies for device inventory, IPAM networks, VLANs, project versions, and IP allocations.
- Checks parent-project ownership for both reads/updates/deletes and inserted/updated rows.
- Ensures a topology linked to a project can only reference a project owned by the same user.
- Ensures an IP allocation's optional device belongs to the same project as its network.
- Changes lab attempts and user progress to owner-only reads.
- Removes client write grants for lab attempts and user progress. A future trusted server path must validate and write scores/achievements.

The `admin` application role does not bypass tenant isolation. Global administrative access must be implemented through a trusted server-side process with explicit authorization, not by trusting a browser role.

## Staging verification

Apply migrations 001, 002, and 003 to a disposable Supabase project only. Create two test users and separate projects.

Verify:

1. User A can CRUD child records attached to A's project.
2. User A cannot select, insert, update, or delete records attached to User B's project.
3. User A cannot attach a topology to User B's project.
4. User A cannot create an IP allocation referencing a network or device owned by User B.
5. A user can read only their own lab attempts and progress.
6. The authenticated client cannot insert or modify lab attempts or user progress.
7. The trusted service role can perform the required server-side progress writes.
8. A user cannot change their profile role, email, or ID; updating their own full name remains allowed.

Test both positive and negative cases through the Supabase client with real authenticated sessions. Do not rely only on SQL Editor tests run as the database owner, because the owner bypasses RLS.

## Known remaining work

- No Supabase migration has been applied or tested against a live staging project.
- The browser app still stores workspace data in localStorage. Cloud CRUD for topologies, projects, inventory, IPAM, VLANs, and notes is not implemented.
- Lab scoring and achievement writes need a trusted server endpoint or database function with validated inputs.
- A complete role-aware admin console is not implemented.
- Do not merge/deploy these migrations until the staging checks and GitHub quality workflow pass.
