# UI, UX, and Responsive Rules

Apply to visual work alongside `general.md`, `code-style.md`, and `frontend.md`. Apply the installed Antislop skills in **DURING** mode.

## Design direction

- Inspect the existing screen, components, Bootstrap usage, and CSS before designing or changing UI.
- Maintain the product's established visual identity. Do not replace it with generic AI aesthetics or another product's design.
- Use an existing design brief or `DESIGN.md` when present; do not invent branding, logos, avatars, testimonials, or product claims.
- If visual direction is genuinely missing for a new design, seek the minimum clarification needed or label the result as a provisional draft, as appropriate.
- Choose visual techniques for a concrete purpose: hierarchy, readability, navigation, affordance, or brand identity.

## Layout and styling

- Use Bootstrap as the foundation where the project already does. Add focused component CSS for genuine custom needs.
- Prefer compact, balanced proportions consistent with the app: buttons, gaps, padding, type sizes, cards, and modals must not become oversized without reason.
- Prefer Flexbox for simpler one-dimensional composition; use Grid when it communicates the layout more clearly.
- Keep CSS reasonably component-scoped. Minor repetition is acceptable when a shared abstraction would create needless coupling.
- Avoid decorative gradients, glassmorphism, excessive glow, identical card grids, ornamental icons, and animations used without purpose.
- Do not force a light/dark toggle, extra screens, or decorative sections when not part of the approved scope.

## Interaction and accessibility

- Build responsive layouts for realistic small and large screens, including overflow, text wrapping, modals, tables, and tap targets.
- Use meaningful labels and accessible controls. Preserve keyboard navigation and visible focus states.
- Aim for WCAG AA text contrast; validate specific colors when changing them.
- Provide sensible loading, empty, error, disabled, and success states for interactions affected by the task.
- Every active button, link, and control must have working behavior. An intentionally unavailable feature can remain visibly disabled or clearly labeled when required by the product.
- Do not fabricate statistics, users, testimonials, performance claims, routes, or content to fill space.

## Antislop and scope

- Read the core `antislop` filter and the task-specific UI, accessibility, or mobile skills already present in the project.
- Apply those checks throughout implementation, not just after coding.
- Treat the existing design and explicit product decisions as source requirements. When a skill would force an unrequested feature, redesign, or conflicting behavior, surface the conflict; do not silently expand scope.
- Verify the affected states and breakpoints using tools actually available. State clearly what was not visually or interactively tested.
