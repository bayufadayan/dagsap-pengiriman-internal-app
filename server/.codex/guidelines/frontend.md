# Frontend Rules (React and JavaScript)

Apply alongside `general.md` and `code-style.md`. Follow the frontend stack and folder conventions that actually exist in the repository.

## Components and files

- **One React function component per file.** Do not define extra React components inside a component file, including tiny nested components.
- Keep component files focused on rendering and interaction logic appropriate to that component.
- Do not declare custom helper functions or component-specific constants at **module scope** in a React component file. Put local values/functions inside the component; move reusable or substantial pure logic into a separate feature helper module when justified.
- Do not extract every JSX fragment into a new component. Extract when it is meaningful, reused, independently understandable, or too complex to keep inline.
- Follow the existing feature-based structure. Avoid new folders for a single trivial file.
- Keep custom CSS in separate stylesheet files, not embedded as large CSS blocks in JSX. Prefer existing Bootstrap classes and design conventions first.

## State, hooks, and data fetching

- Use local state for local interactions; use existing shared state tools only for genuinely shared concerns.
- Use existing data-fetching practices (such as React Query and API modules, where present). Do not add a new fetching pattern for one endpoint.
- Place HTTP requests in established API modules when that is the project's pattern; avoid scattering request details throughout JSX.
- Introduce a mapper only if the transformation is meaningful or reused. Do not create a mapper just to return fields unchanged.
- Use hooks for React lifecycle and reactive behavior; use pure utility functions for framework-independent transformations.
- Do not add `useMemo`, `useCallback`, `useEffect`, or global state automatically. Each should solve a specific problem.
- Derive values directly during render when cheap and safe. Avoid effects that simply mirror props or derived state.
- Keep forms, loading, empty, error, and success states understandable and aligned with existing components.

## Events and component behavior

- Use straightforward handlers with names matching their actions. Avoid excessive wrapper handlers that only forward parameters.
- Keep short, single-use handlers local. Extract complicated logic when this improves readability.
- Avoid introducing unnecessary prop drilling solutions, custom hooks, or context providers.
- Preserve working routes, role/permission checks, API field names, status labels, and existing behavior.
- For features awaiting a backend/API, follow explicit product decisions: a clearly disabled or labeled control may remain when it is intentionally part of the UI. Never make a dead control appear functional.

## Styling boundaries

- Follow `.codex/guidelines/ui-ux.md` for any layout, responsive, CSS, visual, accessibility, or copy change.
- Default to the project's existing spacing and Bootstrap conventions; do not introduce a competing styling system.
- Prefer Flexbox for straightforward one-dimensional layout. Use CSS Grid where a two-dimensional layout is a better fit.
- Do not perform a redesign while implementing an unrelated feature or bug fix.
