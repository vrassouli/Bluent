# Enterprise Workspace / IDE

## Relevant Bluent components

- DockPanel — locate the exact package, namespace and API in COMPONENT-INDEX.md.
- DockBar — locate the exact package, namespace and API in COMPONENT-INDEX.md.
- DockContainer — locate the exact package, namespace and API in COMPONENT-INDEX.md.
- SplitPanelContainer — locate the exact package, namespace and API in COMPONENT-INDEX.md.
- MdiTabList — locate the exact package, namespace and API in COMPONENT-INDEX.md.
- PropertyEditor — locate the exact package, namespace and API in COMPONENT-INDEX.md.
- Toolbar — locate the exact package, namespace and API in COMPONENT-INDEX.md.

## Composition recipe

1. Use DockPanel services for named dock regions and active-panel state.
2. Use SplitPanelContainer for region geometry and resizing.
3. Use MDI components for document tabs.
4. Use PropertyEditor only through documented extension points.

## Guardrails

This is composition guidance, not a substitute for component contracts. Do not invent missing Razor parameters or event signatures.
