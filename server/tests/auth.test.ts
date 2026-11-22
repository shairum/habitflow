import assert from 'node:assert/strict';
import test from 'node:test';

import { hashPassword, verifyPassword } from '../src/lib/passwords';
import { passwordSchema, usernameSchema } from '../src/schemas/auth';

test('password hashing is salted and verifiable', async () => {
  const first = await hashPassword('StrongPass1');
  const second = await hashPassword('StrongPass1');

  assert.notEqual(first, second);
  assert.equal(await verifyPassword('StrongPass1', first), true);
  assert.equal(await verifyPassword('WrongPass1', first), false);
});

test('username is normalized and restricted to Latin letters, digits and underscore', () => {
  assert.equal(usernameSchema.parse('Roman_01'), 'roman_01');
  assert.equal(usernameSchema.safeParse('Роман').success, false);
  assert.equal(usernameSchema.safeParse('ab').success, false);
});

test('password policy requires length, upper, lower and digit', () => {
  assert.equal(passwordSchema.safeParse('StrongPass1').success, true);
  assert.equal(passwordSchema.safeParse('weakpass1').success, false);
  assert.equal(passwordSchema.safeParse('WeakPass').success, false);
  assert.equal(passwordSchema.safeParse('Пароль123A').success, false);
});
