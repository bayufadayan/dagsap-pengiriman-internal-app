# Frontend instructions

- Follow existing React, feature-folder, API module, Bootstrap, and CSS conventions. Keep components focused and extract code when it improves clarity, reuse, or testing.
- Prefer one component per file. A small component used only locally may stay in the same file when that is clearer. Static constants may live outside a component.
- Keep state local when possible, derive values during render, and add hooks or shared state only when needed. Keep HTTP requests in the existing API modules.
- Preserve routes, permissions, API fields, and existing behavior unless the task requires changes. Provide clear loading, empty, error, disabled, and success states.
- Follow the established SPID visual style and existing components. Use scoped CSS for custom styling and avoid unrelated redesigns.
- Support realistic screen sizes, accessible labels and controls, keyboard navigation, visible focus, and adequate contrast. Make active controls work and clearly indicate unavailable actions.
- Verify affected interactions and layouts with available tools and report what could not be checked.
