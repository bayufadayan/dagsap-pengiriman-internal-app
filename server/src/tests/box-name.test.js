import assert from 'node:assert/strict';
import test from 'node:test';

import { generateDefaultBoxName } from '#utils/box-name';

test('formats the default box name from sequence and operational date', () => {
  assert.equal(generateDefaultBoxName(1, '2026-08-09'), 'BOX 001 260809');
});

test('does not truncate box name sequences above 999', () => {
  assert.equal(generateDefaultBoxName(1000, '2026-08-09'), 'BOX 1000 260809');
});
