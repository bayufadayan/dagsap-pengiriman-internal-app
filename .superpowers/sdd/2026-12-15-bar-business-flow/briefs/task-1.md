# Task 1 Brief — Snapshot schema and model associations

Read `docs/superpowers/specs/2026-12-15-bar-business-flow-design.md` and Task 1 in `docs/superpowers/plans/2026-12-15-bar-business-flow.md`.

Implement a reversible schema change that adds required `bar_role_id` and `sequence` snapshots to `bar_record_section`, backfills from the matching record's type mapping and section role, changes `bar_final_review` uniqueness to `(bar_record_id, pic_auditor_id)`, and aligns Sequelize models/associations. `down` must stop before data loss/incompatible uniqueness if any BAR record exists. Extend `deleteBarRole` to return its normal `409` when a report snapshot references that role. Do not run a database migration.

Interfaces consumed later:
- `BarRecordSection.bar_role_id` and `.sequence` are required and come from the selected type's ordered mapping.
- `BarRecord.associations.finalReviews` is a `hasMany` association.
- `BarFinalReview` has a composite unique index for record and PIC Auditor.

Required TDD:
1. Add `server/test/bar-business-flow-schema.test.js` covering model metadata, the association, migration behavior using a query-interface stub, and deletion protection for a snapshotted role.
2. Run `node --test test/bar-business-flow-schema.test.js` from `server/` and confirm it fails before implementation.
3. Implement migration/models; ensure empty-table migration calls succeed and `down` guards existing records.
4. Re-run the same command and confirm it passes.

Commit only this task's migration, models, test, and plan update with `feat(bar): snapshot section roles for audit records`.
