# Project Instructions for Codex

## Core principles

- Follow the existing codebase and the user's requirements. Do not impose a new architecture or coding style.
- Write junior-friendly code: explicit, readable, consistent, modular where useful, and easy to maintain.
- Prefer the simplest correct solution. Avoid over-engineering, unnecessary helpers, abstractions, layers, files, and dependencies.
- Make scoped changes. Do not refactor, redesign, rename, or change unrelated behavior without a clear need.
- Respect existing API contracts, data flows, and established UI patterns.

## Coding rules

The Markdown files in `.codex/guidelines/` are project coding guidelines, not Codex command-execution `.rules` files. Codex must load them using the references below; this folder is not auto-loaded.
Read only the rules relevant to the task, with `general.md` and `code-style.md` applying to all code changes:

- All code changes: `.codex/guidelines/general.md` and `.codex/guidelines/code-style.md`.
- React/frontend changes: also read `.codex/guidelines/frontend.md`.
- Node.js/backend changes: also read `.codex/guidelines/backend.md`.
- UI, CSS, layout, accessibility, copy, or responsive changes: also read `.codex/guidelines/ui-ux.md` and the relevant Antislop skills.
- For a full-stack task, apply both frontend and backend rules.

When instructions conflict, do not silently ignore explicit product requirements. Preserve the requested scope and explain any material conflict or trade-off.

## Working agreement

- Inspect relevant existing files and conventions before editing; do not read the entire repository for small tasks.
- Make focused edits directly in source files; do not create scripts solely to rewrite source or CSS by string replacement.
- Validate using the project's existing commands and tests relevant to the changes. Never claim a test passed unless it ran.
- Do not run destructive commands, discard changes, modify secrets, add dependencies, or introduce breaking migrations without explicit authorization.
- In the final response, summarize changes, files touched, tests run, and any limitations. Generate ZIP or patch artifacts when requested, rather than by default for in-repository edits.

<!-- antislop:start -->
## antislop

For UI, copy, accessibility, responsive layout, or code-comment work, use the existing Antislop instructions relevant to the task:

- Core filter: `antislop` (`.codex/skills/antislop/SKILL.md`).
- UI / visual: `antislop-ui` (`.codex/skills/antislop-ui/SKILL.md`).
- People / accessibility: `antislop-human` (`.codex/skills/antislop-human/SKILL.md`).
- Mobile / responsive: `antislop-layoutmobile` (`.codex/skills/antislop-layoutmobile/SKILL.md`).

The owner has already selected **DURING** mode: apply Antislop throughout planning and implementation, not only in a final audit. Do not ask again at the start of every task unless the owner wants to switch modes.

Use the project's existing UI and explicit design direction as the primary reference. If an Antislop instruction conflicts with an approved product requirement or scope, explain the conflict instead of silently adding, removing, or changing features.

To update Antislop later: `npx antislop-ai --update`, or run `npx antislop-ai` and choose **Overwrite them**.
<!-- antislop:end -->
