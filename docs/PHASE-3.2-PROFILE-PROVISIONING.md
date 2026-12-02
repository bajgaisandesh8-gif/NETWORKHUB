# Phase 3.2 — Auth profile provisioning

**Working branch:** `phase-3.2/profile-provisioning`  
**Database changes applied:** No  
**Production data accessed:** No

## Problems addressed

1. The original schema created `public.profiles`, but did not create a profile when a new Supabase Auth user signed up. The frontend expected a profile row immediately after signup, so valid accounts could be created without an application profile.
2. The frontend selected `avatar_url`, but the existing schema does not define that column. That made profile hydration fail against the checked-in schema.
3. The old profile UPDATE policy allowed a user to update their own entire row, including `role`. RLS row ownership alone does not prevent self-promotion.
4. The client attempted to sync topologies to a non-existent `saved_topologies` table using a custom REST helper that defaulted to the public anon key rather than the authenticated user's session. This was not reliable cloud persistence and was removed.
5. The cloud status dialog claimed workspace data was synchronized even though the data service persisted it only in browser localStorage.

## Changes in this phase

- Adds `002_auth_profile_provisioning.sql`.
- Adds a `SECURITY DEFINER` trigger function with an empty search path. New email-auth users receive a `profiles` row with the least-privileged `student` role.
- The trigger reads only the display name from user metadata; it does not accept a client-supplied role.
- An Auth-user update trigger keeps the profile email and display name aligned after changes made through Supabase Auth, without copying or changing the profile role.
- Backfills existing email-auth users who do not yet have a profile. Existing profile rows and roles are left unchanged.
- Removes broad profile write grants for `anon` and `authenticated`, then grants authenticated users only `UPDATE(full_name)`. This prevents self-service role changes through the normal client API.
- Keeps profile reads scoped to the authenticated user's own row through the existing SELECT policy.
- Fixes the profile query to select only columns present in the checked-in schema.
- Removes the broken topology sync request to the non-existent `saved_topologies` table.
- Corrects the status dialog: Supabase Auth configuration does not mean workspace data is cloud-synced. Topologies, projects, labs, notes, and progress remain browser-local.

## Required staging verification before production

Use a disposable Supabase project, never production, and apply migrations in order:

1. `001_initial_schema.sql`
2. `002_auth_profile_provisioning.sql`

Then verify:

- A new email signup creates exactly one `profiles` row.
- The profile `id` equals the Auth user's UUID.
- The profile role is `student`, even if signup metadata includes a forged `role: admin` value.
- A user can read their own profile but cannot read another user's profile.
- An authenticated user can update `full_name`.
- An authenticated user cannot update `role`, `email`, or `id`.
- A pre-existing Auth user with no profile receives one after migration.
- Existing profile rows and role assignments are not overwritten by the backfill.
- A user whose profile role is outside the supported role contract is denied application hydration.
- Signup with email confirmation enabled shows the confirmation message; after confirmation, login hydrates the trigger-created profile.
- Changing the Auth email or display name updates the matching profile fields while preserving its role.

Example staging-only checks (run while authenticated as the test user):

```sql
-- Should return only the signed-in user's own profile row.
select id, email, full_name, role
from public.profiles
where id = auth.uid();

-- This must fail for the authenticated client role because UPDATE(role)
-- is intentionally not granted.
update public.profiles
set role = 'admin'
where id = auth.uid();
```

To test cross-user access, create two disposable users and confirm that User A cannot select or update User B's profile through the authenticated client.

## Important deployment notes

- The migration is source code only; it has not been applied to any database.
- The backfill writes profile rows for existing Auth users who are missing them. Review the target project's user population before applying it.
- The migration intentionally removes self-service profile role updates. Any legitimate role assignment must be performed by a trusted administrator/server-side process, not by the browser client.
- Cloud persistence for topologies/projects/progress is still not implemented. Do not advertise it as available or enable it by pointing the client at a guessed table.
- Do not merge or deploy until the SQL has passed the staging checks above and the GitHub quality workflow is green.
