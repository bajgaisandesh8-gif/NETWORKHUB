import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isUserRole, normalizeDatabaseRole } from '../src/utils/userRoles';

test('normalizes the database educator role to the application instructor role', () => {
  assert.equal(normalizeDatabaseRole('educator'), 'instructor');
});

test('preserves every supported application/database role', () => {
  assert.equal(normalizeDatabaseRole('student'), 'student');
  assert.equal(normalizeDatabaseRole('instructor'), 'instructor');
  assert.equal(normalizeDatabaseRole('engineer'), 'engineer');
  assert.equal(normalizeDatabaseRole('admin'), 'admin');
});

test('rejects unknown or malformed database roles instead of downgrading them', () => {
  assert.equal(normalizeDatabaseRole('owner'), null);
  assert.equal(normalizeDatabaseRole(''), null);
  assert.equal(normalizeDatabaseRole(null), null);
  assert.equal(normalizeDatabaseRole(undefined), null);
});

test('validates local application roles', () => {
  assert.equal(isUserRole('engineer'), true);
  assert.equal(isUserRole('admin'), true);
  assert.equal(isUserRole('educator'), false);
  assert.equal(isUserRole('unknown'), false);
});
