# Persian and RTL Applications

## Relevant Bluent components

- DateField — locate the exact package, namespace and API in COMPONENT-INDEX.md.
- Calendar — locate the exact package, namespace and API in COMPONENT-INDEX.md.
- TimeField — locate the exact package, namespace and API in COMPONENT-INDEX.md.
- DataGrid — locate the exact package, namespace and API in COMPONENT-INDEX.md.
- Breadcrumb — locate the exact package, namespace and API in COMPONENT-INDEX.md.
- NavList — locate the exact package, namespace and API in COMPONENT-INDEX.md.
- Menu — locate the exact package, namespace and API in COMPONENT-INDEX.md.

## Composition recipe

1. Set document language and direction at the application root.
2. Use the documented culture/value contract for date, time and numeric inputs.
3. Validate both fa-IR and an LTR culture.
4. Do not claim Jalali support unless the component reference says so.

## Guardrails

This is composition guidance, not a substitute for component contracts. Do not invent missing Razor parameters or event signatures.
