# Backend instructions

- Follow the existing module structure, route/controller/service/repository conventions, ORM, validation, and naming patterns. Add layers or helpers only when they improve clarity or reuse.
- Preserve API paths, response shapes, status codes, and error conventions unless the task requires a change.
- Validate untrusted input at the boundary and enforce authentication and authorization on the server. Return useful errors without exposing sensitive details.
- Use transactions when related writes must succeed or fail together. Keep database constraints and business rules consistent, and avoid unnecessary queries.
- Treat migrations, seeders, data changes, and deletion as consequential. Do not run destructive or production-affecting operations without authorization.
- Check relevant success, validation, authorization, not-found, and failure cases. Report untested database assumptions.
