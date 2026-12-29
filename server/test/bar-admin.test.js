import assert from 'node:assert/strict';
import { afterEach, mock, test } from 'node:test';

import db from '#database/models/index';
import { replaceTypeSections } from '#modules/branch-audit-reports/bar-type-section/bar-type-section.service';
import { replaceTypeSectionsSchema } from '#modules/branch-audit-reports/bar-type-section/bar-type-section.validation';
import { replaceSectionTypesSchema } from '#modules/branch-audit-reports/bar-type-section/bar-type-section.validation';

afterEach(() => mock.restoreAll());

test('mapping type-section rejects duplicate sections and order values', () => {
  const result = replaceTypeSectionsSchema.safeParse({
    sections: [
      { section_id: 1, response_role_id: 2, sort_order: 1 },
      { section_id: 1, response_role_id: 3, sort_order: 2 },
    ],
  });

  assert.equal(result.success, false);
});

test('mapping section-types allows the same order across different types', () => {
  const result = replaceSectionTypesSchema.safeParse({
    types: [
      { type_id: 1, response_role_id: 2, sort_order: 1 },
      { type_id: 2, response_role_id: 3, sort_order: 1 },
    ],
  });

  assert.equal(result.success, true);
});

test('replacing type sections saves the response role and order in one transaction', async () => {
  const transaction = { LOCK: { UPDATE: 'UPDATE' } };
  const sections = [
    { section_id: 10, response_role_id: 20, sort_order: 1 },
    { section_id: 11, response_role_id: 20, sort_order: 2 },
  ];
  mock.method(db.sequelize, 'transaction', async (callback) => callback(transaction));
  mock.method(db.BarType, 'findByPk', async () => ({ id: 1 }));
  mock.method(db.BarSection, 'findAll', async () => [{ id: 10 }, { id: 11 }]);
  mock.method(db.BarRole, 'findAll', async () => [{ id: 20 }]);
  mock.method(db.BarTypeSection, 'destroy', async () => 2);
  mock.method(db.BarTypeSection, 'bulkCreate', async (items) => items);
  mock.method(db.BarTypeSection, 'findAll', async () => sections);

  const result = await replaceTypeSections(1, sections);

  assert.deepEqual(result, sections);
  assert.deepEqual(db.BarTypeSection.bulkCreate.mock.calls[0].arguments[0], [
    { ...sections[0], type_id: 1 },
    { ...sections[1], type_id: 1 },
  ]);
  assert.equal(
    db.BarTypeSection.bulkCreate.mock.calls[0].arguments[1].transaction,
    transaction
  );
});
