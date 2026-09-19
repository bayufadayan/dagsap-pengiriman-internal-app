import assert from 'node:assert/strict';
import test from 'node:test';

import { CODE_PREFIX } from '#constants/enums.constants';
import generateCode from '#utils/code-generator';

const location = {
  code: 'GW',
};

test('formats shipment code without displaying the internal SPID prefix', () => {
  assert.equal(generateCode(CODE_PREFIX.SHIPMENT, location, '2026-09-06', 1), '260906-GW-001');
});

test('formats box code with a three-digit sequence', () => {
  assert.equal(generateCode(CODE_PREFIX.BOX, location, '2026-09-06', 12), 'BOX-260906-GW-012');
});

test('does not truncate sequence numbers above 999', () => {
  assert.equal(
    generateCode(CODE_PREFIX.TRIP, location, '2026-09-06', 1000),
    'TRIP-260906-GW-1000'
  );
});

test('rejects non-positive and non-integer sequence numbers', () => {
  assert.throws(
    () => generateCode(CODE_PREFIX.BOX, location, '2026-09-06', 0),
    /bilangan bulat positif/
  );
  assert.throws(
    () => generateCode(CODE_PREFIX.BOX, location, '2026-09-06', 1.5),
    /bilangan bulat positif/
  );
});
