# Dialog, Drawer and Overlay Workflows

## Relevant Bluent components

- Containers — locate the exact package, namespace and API in COMPONENT-INDEX.md.
- Dialog — locate the exact package, namespace and API in COMPONENT-INDEX.md.
- Drawer — locate the exact package, namespace and API in COMPONENT-INDEX.md.
- Popover — locate the exact package, namespace and API in COMPONENT-INDEX.md.
- Menu — locate the exact package, namespace and API in COMPONENT-INDEX.md.
- ContextMenu — locate the exact package, namespace and API in COMPONENT-INDEX.md.
- Toast — locate the exact package, namespace and API in COMPONENT-INDEX.md.
- ITooltipService — locate the exact package, namespace and API in COMPONENT-INDEX.md.

## Composition recipe

1. Use Dialog for blocking decisions, Drawer for larger side workflows and Popover for anchored interactive content.
2. Tooltip is non-interactive descriptive content.
3. Use ContextMenu for native context invocation.
4. Mount one Containers host per interactive DI scope.

## Guardrails

This is composition guidance, not a substitute for component contracts. Do not invent missing Razor parameters or event signatures.
