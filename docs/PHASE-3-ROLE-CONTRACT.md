# Phase 3.1 — Role Contract

**Working branch:** `phase-3/role-contract`  
**Database changes:** None  
**Production data:** Not accessed

## Canonical application roles

The application role union is:

- `student`
- `instructor`
- `engineer`
- `admin`

The existing database migration permits `student`, `educator`, `engineer`, and `admin`. The application normalizes the known database alias `educator` to `instructor`. The existing `instructor` value is also accepted for compatibility with any environments that already use it.

## Fail-closed behavior

- Unknown, empty, or malformed database role values return `null`.
- Auth hydration refuses to establish an application profile when the role is unknown.
- It no longer silently converts an unknown database role to `student`.
- The app does not trust `user_metadata.role`; role data still comes from the RLS-protected `profiles` row.
- Signup continues to create the least-privileged `student` role; the client does not accept a requested privileged role.

## Tests

`tests/userRoles.test.ts` covers the educator alias, supported roles, unknown values, and local application role validation.

Run:

```bash
npm test
npm run lint
npm run build
```

These checks must pass in CI before the branch is considered ready. This phase does not create or alter database policies, migrations, or user records.
