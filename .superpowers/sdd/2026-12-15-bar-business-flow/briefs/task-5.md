# Task 5 Brief — API documentation and integration verification

Read the BAR business-flow spec and Task 5 in `docs/superpowers/plans/2026-12-15-bar-business-flow.md`.

Document all 11 implemented endpoints in `server/docs/branch-audit-reports-business-flow-api.md`. Match route paths, Zod request schemas, controller response envelopes, role checks, response shapes, workflow stage/status transitions, and actual `400`, `403`, `404`, and `409` cases. Include concise examples. History remains `GET /api/bar/records?branch_id=<id>` and is available to any user with current BAR access.

Add access-control/integration assertions in `server/test/bar-business-flow.test.js`: the root BAR router stays authenticated, settings remain super-admin-only, workflow users are checked by current BAR roles, a user without BAR access cannot read record/history or workflow inbox data, and detail exposes the approved review plus only the caller's own pending draft.

Run `node --test test/bar-business-flow-schema.test.js` and `node --test test/bar-business-flow.test.js` from `server/`, plus targeted ESLint, Prettier, and `git diff --check`. Do not run migrations. Confirm the task changes only BAR business-flow tests and API documentation, with root route edits only if integration fixes prove necessary.

Commit with `docs(bar): document business flow API`.
