# Search and Filtering

## Relevant Bluent components

- TextField — locate the exact package, namespace and API in COMPONENT-INDEX.md.
- SelectField — locate the exact package, namespace and API in COMPONENT-INDEX.md.
- DateField — locate the exact package, namespace and API in COMPONENT-INDEX.md.
- DataGrid — locate the exact package, namespace and API in COMPONENT-INDEX.md.
- DataList — locate the exact package, namespace and API in COMPONENT-INDEX.md.
- DataPager — locate the exact package, namespace and API in COMPONENT-INDEX.md.

## Composition recipe

1. Use fields matching each filter's data type.
2. Keep filter state in the page/view model.
3. Use only the documented DataPager callback or URL mode.
4. Do not infer server-side filtering from a component's data-source parameter.

## Guardrails

This is composition guidance, not a substitute for component contracts. Do not invent missing Razor parameters or event signatures.
