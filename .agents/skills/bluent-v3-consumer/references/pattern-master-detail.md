# Master / Detail

## Relevant Bluent components

- SplitPanelContainer — locate the exact package, namespace and API in COMPONENT-INDEX.md.
- MasterContainer — locate the exact package, namespace and API in COMPONENT-INDEX.md.
- DataGrid — locate the exact package, namespace and API in COMPONENT-INDEX.md.
- DataList — locate the exact package, namespace and API in COMPONENT-INDEX.md.
- Card — locate the exact package, namespace and API in COMPONENT-INDEX.md.

## Composition recipe

1. Use SplitPanelContainer for user-resizable regions.
2. Choose DataGrid or DataList for the master collection based on density.
3. Keep selection state in the owning page unless a documented service owns it.

## Guardrails

This is composition guidance, not a substitute for component contracts. Do not invent missing Razor parameters or event signatures.
