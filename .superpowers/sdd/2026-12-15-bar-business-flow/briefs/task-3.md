# Task 3 Brief — PIC inbox and response workflow

Read the BAR business-flow spec and Task 3 in `docs/superpowers/plans/2026-12-15-bar-business-flow.md`.

Create `bar-inbox` and `bar-pic-response` route/controller/service/repository/validation modules. Read current BAR role membership on inbox and every save/submit. A user with a snapshotted section role sees the open section and can read full report detail. Save one private pending response per user/report without creating `bar_response_section` links. On submit, lock the report/section rows, recheck the user's current roles, and link the saved response to every still-open section matching those role IDs. A user with multiple assigned PIC roles can respond to multiple sections with the same response. If all eligible sections are already answered, return `409` and preserve the draft. When this submission completes the last open section, finish PIC Response and start Final Review atomically.

Routes:
- `GET /inbox/pic`
- `PUT /records/:id/pic-response`
- `POST /records/:id/pic-response/submit`

Do not accept section IDs from the client. Keep the existing BAR settings and record routes unchanged.

Required TDD:
1. Add tests for role-filtered inbox and draft, private response save, one response covering several roles, role removal, stale/answered section conflict preserving the draft, and PIC-to-final-review transition.
2. Run `node --test test/bar-business-flow.test.js` from `server/` and confirm red.
3. Implement the three-layer modules and add response links/state transitions transactionally.
4. Run the same focused suite and Prettier/ESLint; expect all PIC tests green.

Commit this task's files with `feat(bar): add PIC response workflow`.
