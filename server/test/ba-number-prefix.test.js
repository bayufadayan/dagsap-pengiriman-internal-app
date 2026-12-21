import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createTypeSchema, patchTypeSchema } from '#modules/berita-acara/ba-type/ba-type.validation';

test('prefix nomor BA wajib pada Type baru dan harus berformat valid', () => {
  const type = { code: 'RFPJ', name: 'Revisi Faktur', fields: [], is_document_template: false };
  assert.equal(createTypeSchema.safeParse(type).success, false);
  assert.equal(createTypeSchema.safeParse({ ...type, number_prefix: 'BA/PT.DEE/RFPJ/' }).success, true);
  assert.equal(patchTypeSchema.safeParse({ number_prefix: 'BA/PT.DEE/RFPJ' }).success, false);
  assert.equal(patchTypeSchema.safeParse({ number_prefix: 'BA/PT.DEE/RFPJ/' }).success, true);
});
