# Backend Rules (Node.js, Express, and Database)

Apply alongside `general.md` and `code-style.md`. Use the project's actual framework, ORM, validation approach, database conventions, and naming patterns.

## Responsibilities and architecture

- Keep routes, request handling, business rules, and database access understandable without imposing new layers.
- Where the codebase already uses route/controller/service separation, respect it and put logic in the established place.
- Introduce or expand a service only when business logic is substantial, shared, transactional, or clearly easier to test separately. A simple single-use request does not automatically need a new service.
- Avoid wrapping every query or function in a redundant helper, repository, manager, use-case, or adapter.
- Separate genuinely reusable business operations from HTTP-specific details when the separation adds value.
- Keep related logic together within the appropriate feature; avoid sprawling shared utility modules.

## API behavior

- Preserve existing endpoint paths, methods, status codes, response shapes, field naming, and error conventions unless explicitly asked to change them.
- Validate untrusted input at the appropriate boundary using the project's existing validator (for example, Zod when present).
- Check authentication and authorization server-side for protected operations. Never rely on the frontend to enforce access.
- Return errors that are useful to clients without leaking credentials, internal stack traces, or sensitive database details.
- Do not change unrelated error mappings or status enums during a focused task.
- Prefer simple, direct async/await control flow and consistent error propagation.

## Database and data integrity

- Follow existing ORM/model/query conventions; do not introduce a second approach without a clear reason.
- Avoid unnecessary queries, obvious N+1 patterns, and loading more data than needed, while keeping query code readable.
- Use a transaction when multiple writes must succeed or fail together. Do not add transactions indiscriminately to independent read-only actions.
- Keep data validation, uniqueness rules, and access restrictions consistent with the database and business requirements.
- Treat schema, migration, seed, and data-delete operations as high-impact changes. Do not run destructive or production-affecting operations without explicit authorization.
- Do not silently change existing records or backfill production data as a side effect of implementing an endpoint.

## Helpers and configuration

- Keep simple logic inside its relevant handler/service when extraction adds no practical value.
- Extract repeated or complex domain calculations into appropriately named feature modules, not generic catch-all utilities.
- Centralize configuration according to existing patterns; never hardcode secrets or environment-specific credentials.
- Avoid new packages, message queues, caches, abstractions, or background jobs until the requirement genuinely needs them.

## Verification

- Check success, validation, authorization, not-found, and failure cases relevant to the changed endpoint.
- Verify response compatibility and database effects; use existing automated tests or isolated local checks where available.
- Report untested database assumptions and limitations instead of presenting them as verified.
