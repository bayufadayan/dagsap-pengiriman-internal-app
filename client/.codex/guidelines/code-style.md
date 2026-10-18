# Code Style and Readability Rules

Applies to every language and layer. Existing project conventions take precedence over generic style preferences.

## Junior-friendly readability

- Make control flow obvious. Prefer familiar language features over compact or surprising syntax.
- Use descriptive names that convey purpose, not generic names such as `data2`, `temp`, or `handleStuff`.
- Keep functions focused on one meaningful responsibility without splitting every small step into a separate function.
- Prefer straightforward conditionals and early returns when they improve clarity. Avoid deeply nested ternaries or dense one-liners.
- Do not introduce unfamiliar language tricks, metaprogramming, clever chaining, or complex generic abstractions without a real need.
- Prefer consistency with surrounding code over personal preferences for patterns, naming, and formatting.

## Helpers, abstractions, and modularity

- Do **not** create a helper merely to rename a one-line expression or wrap a single call.
- Prefer keeping short logic close to where it is used when it only serves one caller.
- Extract logic when it is reused, has nontrivial steps, deserves independent testing, or makes the calling code meaningfully clearer.
- Keep feature-specific helpers near their feature. Move to a shared utility only after genuine cross-feature use is established.
- Do not turn a small implementation into chains of wrappers, factories, adapters, or unnecessary indirection.
- Avoid `utils` or `helpers` becoming miscellaneous dumping grounds; give each module a recognizable responsibility.
- Prefer a small amount of obvious duplication over an abstraction that couples unrelated features.

## Naming and organization

- Follow the existing naming rules for files, exports, functions, API requests, and variables.
- Use verbs for functions that perform actions or retrieve information, and names that describe the actual behavior.
- Name Boolean values as conditions where practical (`isLoading`, `hasAccess`, `canEdit`).
- Keep related code together: inputs, local state, derived values, handlers, and output should follow a logical flow that matches nearby files.
- Do not introduce new directories or rename established modules unless there is a concrete reason.

## Formatting

- Keep related statements close together; separate distinct logical blocks with a **single** blank line.
- Do not insert blank lines after every declaration or between properties of the same object, including API response objects.
- Follow existing indentation, quote style, import ordering, trailing commas, and the project's formatter/linter.
- Prefer explicit, readable expressions over condensed expressions that are harder to debug.
- Add comments for *why* something non-obvious exists, special constraints, or important trade-offs. Do not narrate self-explanatory code.
- Avoid long, decorative, or generic AI-generated comments and unnecessary JSDoc for obvious private functions.

## Decision check before extracting

Before adding a function, file, or layer, ask internally:

1. Does it have a distinct, meaningful responsibility?
2. Does it make the code more understandable, reusable, or testable?
3. Is this consistent with the project's structure?
4. Is the added indirection worth its maintenance cost?

If the answers do not justify the extraction, keep the implementation local and simple.
