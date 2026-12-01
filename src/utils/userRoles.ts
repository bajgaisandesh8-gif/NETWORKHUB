/**
 * Application role contract.
 *
 * The database schema stores "educator", while the UI historically used
 * "instructor". Normalize that one known alias explicitly. Unknown values
 * must fail closed instead of being silently treated as a student.
 */
export type UserRole = 'student' | 'instructor' | 'engineer' | 'admin';

export function isUserRole(value: unknown): value is UserRole {
  return value === 'student'
    || value === 'instructor'
    || value === 'engineer'
    || value === 'admin';
}

export function normalizeDatabaseRole(value: unknown): UserRole | null {
  switch (value) {
    case 'student':
    case 'engineer':
    case 'admin':
    case 'instructor':
      return value;
    case 'educator':
      return 'instructor';
    default:
      return null;
  }
}
