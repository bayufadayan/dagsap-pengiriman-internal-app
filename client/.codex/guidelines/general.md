# General Engineering Rules

Applies to frontend, backend, scripts, and configuration changes.

## Principles

- Keep code **junior-friendly**: readable, explicit, consistent, easy to explain, and maintainable by a developer still learning the codebase.
- Favor the simplest correct implementation that meets the real requirement. Simple does not mean skipping validation, error handling, or important edge cases.
- Maintain a useful separation of responsibilities without creating abstraction for its own sake.
- Follow patterns already established in the relevant feature. A new approach needs a concrete reason, not a preference for a newer pattern.
- Prefer incremental improvements over large rewrites.

## Before changing code

- Understand the requested behavior, affected files, dependencies, and current data flow.
- Read only the relevant code and configuration; expand inspection when the change crosses boundaries.
- Check for existing components, functions, utilities, hooks, services, or patterns before creating new ones.
- Preserve existing public behavior unless the task explicitly requests a change.
- If requirements are genuinely ambiguous and proceeding would create a material risk, ask a focused question. Otherwise make a reasonable, minimal decision and state the assumption.

## During implementation

- Solve the requested problem at the appropriate existing layer.
- Avoid unrelated cleanup, sweeping renames, broad refactoring, speculative optimization, and new architectural patterns.
- Do not add a dependency, state-management solution, framework, folder layer, or configuration just because it may be useful later.
- Avoid duplicate business logic; reuse an existing abstraction when it fits. Small local duplication is acceptable when extracting it would make code harder to follow.
- Do not create helper functions, utility modules, components, services, hooks, or constants files without a clear responsibility or meaningful benefit.
- Prefer direct code for short, single-use logic. Extract when it materially improves comprehension, enables reuse, isolates complex behavior, or improves testing.
- Do not hide important steps behind clever shortcuts.
- Keep errors understandable, handle realistic failure paths, and never silently swallow errors.
- Protect existing access controls, validation, API contracts, and data integrity.
- Never hardcode or expose tokens, passwords, private keys, or other secrets; do not log sensitive data.

## Scope and safety

- Change only files necessary for the task, including required tests and closely related supporting code.
- Do not modify unrelated functionality or UI just to make the implementation more uniform.
- Do not perform destructive Git operations, reset user changes, alter production data, or introduce irreversible database changes without explicit authorization.
- If an existing issue outside scope blocks the task, report it rather than silently taking on a second task.

## Verification and delivery

- Check the diff to ensure no unexpected files or behavior changed.
- Run targeted linting, tests, builds, or manual checks appropriate to the change and available environment.
- For bug fixes, validate the failing case and a relevant regression case when practical.
- Do not claim execution, passing tests, browser interactions, or successful integration without evidence.
- Summarize what changed, where it changed, what was verified, and remaining limitations.
- When working directly in a repository, edit the source and report the diff; do not create ZIP/patch files unless requested.
- For an explicitly requested handoff, supply changed/new files only, a unified diff and `.patch` when feasible, plus exact integration instructions. Verify patch applicability against the available source; if uncertain, provide manual-ready replacements and say why.
