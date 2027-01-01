# CRUD Pages

## Relevant Bluent components

- DataGrid — locate the exact package, namespace and API in COMPONENT-INDEX.md.
- DataGridColumn — locate the exact package, namespace and API in COMPONENT-INDEX.md.
- DataPager — locate the exact package, namespace and API in COMPONENT-INDEX.md.
- DataList — locate the exact package, namespace and API in COMPONENT-INDEX.md.
- Dialog — locate the exact package, namespace and API in COMPONENT-INDEX.md.
- Drawer — locate the exact package, namespace and API in COMPONENT-INDEX.md.
- Toast — locate the exact package, namespace and API in COMPONENT-INDEX.md.

## Composition recipe

1. Choose DataGrid for dense tabular data and DataList for record cards.
2. Use DataGridColumn for column-specific contracts.
3. Use Dialog for blocking decisions and Drawer for larger side workflows.
4. Keep paging and selection state in one owner.

## Guardrails

This is composition guidance, not a substitute for component contracts. Do not invent missing Razor parameters or event signatures.
