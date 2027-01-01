# Multi-document Interface

## Relevant Bluent components

- MdiTabList — locate the exact package, namespace and API in COMPONENT-INDEX.md.
- MdiTab — locate the exact package, namespace and API in COMPONENT-INDEX.md.
- MdiTabToolbarItem — locate the exact package, namespace and API in COMPONENT-INDEX.md.

## Composition recipe

1. Load the MDI family reference before creating document tabs.
2. Keep document identity and persistence in the documented service contract.
3. Do not infer MDI service methods from ordinary tabs.

## Guardrails

This is composition guidance, not a substitute for component contracts. Do not invent missing Razor parameters or event signatures.
