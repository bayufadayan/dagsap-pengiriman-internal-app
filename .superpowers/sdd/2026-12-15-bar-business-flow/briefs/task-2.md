# Task 2 Brief — Auditor draft and report lifecycle

Read the BAR business-flow spec and Task 2 in `docs/superpowers/plans/2026-12-15-bar-business-flow.md`.

Add the `bar-record` route/controller/service/repository/validation module. Authenticated BAR endpoints use current `bar_user_role` membership; only role code `auditor` can create, edit, or submit. Create requires a type with at least one mapped section, snapshots section ID/role ID/order, and creates the three seeded stage rows atomically. Draft headers other than type can be blank. Submission validates record number, branch, date range, and report/recommendation for every section, then locks auditor content and starts PIC Response. List/detail access must honor the spec, including completed branch history for any current BAR role holder and full context for a currently assigned PIC. Never accept `auditor_id` or a changed type from the request.

Routes:
- `GET /records`
- `POST /records`
- `GET /records/:id`
- `PATCH /records/:id`
- `POST /records/:id/submit`

Keep settings endpoints at their existing `/api/bar/roles`, `/user-roles`, `/sections`, `/types`, `/stages` paths and protect them with `super_admin` while making workflow endpoints available to authenticated callers for service-level authorization.

Required TDD:
1. Write `server/test/bar-business-flow.test.js` for create snapshots, empty type rejection, draft edit ownership/state, incomplete and invalid-date submit rejection, successful stage transition, and unauthorized detail/history access.
2. Run `node --test test/bar-business-flow.test.js` from `server/` and confirm red.
3. Implement validation, repository, service, controller, and route.
4. Run the same command and confirm green; run Prettier on changed files.

Commit this task's files with `feat(bar): add auditor report workflow`.
