# Data Management

## Relevant Bluent components

- DataGrid — locate the exact package, namespace and API in COMPONENT-INDEX.md.
- DataGridColumn — locate the exact package, namespace and API in COMPONENT-INDEX.md.
- DataList — locate the exact package, namespace and API in COMPONENT-INDEX.md.
- ItemsList — locate the exact package, namespace and API in COMPONENT-INDEX.md.
- ListItem — locate the exact package, namespace and API in COMPONENT-INDEX.md.
- Tree — locate the exact package, namespace and API in COMPONENT-INDEX.md.
- TreeItem — locate the exact package, namespace and API in COMPONENT-INDEX.md.
- HierarchyTreeBrowser — locate the exact package, namespace and API in COMPONENT-INDEX.md.

## Composition recipe

1. Use DataGrid for columns, DataList for rich repeated templates and ItemsList for simple rows.
2. Use Tree for nested nodes.
3. Use specialized hierarchy browsers only for their documented workflows.

## Guardrails

This is composition guidance, not a substitute for component contracts. Do not invent missing Razor parameters or event signatures.
