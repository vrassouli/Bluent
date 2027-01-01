# Navigation

## Relevant Bluent components

- NavList — locate the exact package, namespace and API in COMPONENT-INDEX.md.
- Breadcrumb — locate the exact package, namespace and API in COMPONENT-INDEX.md.
- TabList — locate the exact package, namespace and API in COMPONENT-INDEX.md.
- MdiTabList — locate the exact package, namespace and API in COMPONENT-INDEX.md.
- Menu — locate the exact package, namespace and API in COMPONENT-INDEX.md.
- MenuList — locate the exact package, namespace and API in COMPONENT-INDEX.md.
- Link — locate the exact package, namespace and API in COMPONENT-INDEX.md.

## Composition recipe

1. Use NavList for primary navigation and Breadcrumb for location context.
2. Use TabList for peer views and MDI components for document tabs.
3. Use Menu/MenuList for commands, not route hierarchy.

## Guardrails

This is composition guidance, not a substitute for component contracts. Do not invent missing Razor parameters or event signatures.
