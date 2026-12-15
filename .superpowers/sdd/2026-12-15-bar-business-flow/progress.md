# SDD ledger — plan: docs/superpowers/plans/2026-12-15-bar-business-flow.md

BASE: 164d4ff647f6d6e6f1fdb510a610621d34868891
Branch: feature/261213-berita-acara-apps

Ruling: Use the existing feature branch as this plan's workspace and keep its task-specific commits — it is already the user-selected non-main branch; creating another checkout would put writes outside the permitted workspace and make the requested edits invisible in the current checkout — cost if wrong: work is not isolated from other edits made in this checkout during execution.

Ruling: The referenced test-driven-development skill and subagent-driven-development helper scripts are unavailable in the repository or installed skill locations; follow the plan's explicit RED→GREEN steps and maintain this ledger/briefs manually — cost if wrong: the execution bookkeeping is less automated, but test-first behavior remains explicit.

Task 1: Ruling: Extend the role-delete guard to check `bar_record_section.bar_role_id` snapshots — the new FK keeps roles referenced by historical reports, and without a service-level check the existing delete endpoint would surface a database error instead of its normal `409` — cost if wrong: a role used only by a historical snapshot cannot be deleted (intended to preserve the audit trail).

Task 2: Ruling: Require current BAR role code `auditor` for report create/edit/submit — the workflow names the report author Auditor, while `pic_auditor` is separately reserved for final review — cost if wrong: if the configured author role uses a different code, valid auditors will receive `403` until the code is aligned.

Pre-flight: Task 1 produces `BarRecordSection` role/order snapshots and per-user final-review associations consumed by Task 2 record creation/detail and Tasks 3–4 submit logic; inspected models and design, contracts align.
Pre-flight: Task 2 and Task 3/4 all modify the BAR root router; execute sequentially and preserve existing settings paths and `super_admin` checks.
Pre-flight: Task 5 documents the eleven endpoint contracts produced by Tasks 2–4; no response-shape conflict found.

## Task status

- [x] Task 1: Snapshot schema and model associations
- [x] Task 2: Auditor draft and report lifecycle
- [x] Task 3: PIC inbox and response workflow
- [x] Task 4: PIC Auditor final review
- [ ] Task 5: API documentation and integration verification

Task 1: complete (commit 007afb7, tests: `node --test test/bar-business-flow-schema.test.js` → 5 passed; Prettier check passed)
Task 2: complete (commit 60c14fa, tests: `node --test test/bar-business-flow.test.js` → 10 passed; ESLint and Prettier passed)
Task 3: complete (commit 631ec3d, tests: `node --test test/bar-business-flow.test.js` → 16 passed; ESLint and Prettier passed)
Task 4: complete (commit a0c0ea3, tests: `node --test test/bar-business-flow.test.js` → 21 passed; ESLint and Prettier passed)
Task 5: complete (commit 91cac6f, tests: schema 5 passed; business-flow 26 passed; ESLint, Prettier, diff check passed)
