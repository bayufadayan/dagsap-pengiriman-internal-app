# Task 4 Brief — PIC Auditor final review

Read the BAR business-flow spec and Task 4 in `docs/superpowers/plans/2026-12-15-bar-business-flow.md`.

Create the `bar-final-review` route/controller/service/repository/validation module. `GET /inbox/final-review` lists only reports currently in `final_review` for users with current role code `pic_auditor`, and includes that user's own pending draft. Save creates/updates one private pending row per record/user, only while final review is active; empty response may be saved but cannot be submitted. Submit requires current `pic_auditor`, a non-empty saved draft, and an active final-review record. In one transaction, approve the caller's draft, set `reviewed_at`, complete the Final Review stage, and mark the report `completed` with `completed_at`. The record lock and approved-review check make the first submit win; a later submit gets `409`, leaving the caller's pending draft unchanged. Never return other users' pending drafts.

Routes:
- `GET /inbox/final-review`
- `PUT /records/:id/final-review`
- `POST /records/:id/final-review/submit`

Required TDD:
1. The new tests in `server/test/bar-business-flow.test.js` cover role-filtered inbox, private save and unauthorized save, empty submit rejection, winner completion, and stale second-submit conflict.
2. Run `node --test test/bar-business-flow.test.js` from `server/` and confirm red.
3. Implement service/repository/controller/validation/routes and mount them under the authenticated `/api/bar` router.
4. Run the same suite plus Prettier/ESLint; expected: all final-review tests pass.

Commit this task's files with `feat(bar): add PIC Auditor final review`.
