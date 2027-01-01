# Application Shell

## Relevant Bluent components

- NavList — locate the exact package, namespace and API in COMPONENT-INDEX.md.
- Toolbar — locate the exact package, namespace and API in COMPONENT-INDEX.md.
- Stack — locate the exact package, namespace and API in COMPONENT-INDEX.md.
- TileLayout — locate the exact package, namespace and API in COMPONENT-INDEX.md.
- Containers — locate the exact package, namespace and API in COMPONENT-INDEX.md.
- Breadcrumb — locate the exact package, namespace and API in COMPONENT-INDEX.md.

## Composition recipe

1. Use NavList for primary route hierarchy.
2. Use Toolbar for page/workspace commands.
3. Use Stack or TileLayout for content regions.
4. Mount one Containers host in the interactive layout when service-driven overlays are used.

## Guardrails

This is composition guidance, not a substitute for component contracts. Do not invent missing Razor parameters or event signatures.
