# Property Editor

## Relevant Bluent components

- PropertyEditor — locate the exact package, namespace and API in COMPONENT-INDEX.md.
- TextField — locate the exact package, namespace and API in COMPONENT-INDEX.md.
- NumericField — locate the exact package, namespace and API in COMPONENT-INDEX.md.
- SelectField — locate the exact package, namespace and API in COMPONENT-INDEX.md.
- Checkbox — locate the exact package, namespace and API in COMPONENT-INDEX.md.

## Composition recipe

1. Use PropertyEditor for supported dynamic property mappings.
2. Use fixed Bluent fields for known schemas.
3. Do not reflect arbitrary runtime objects into custom editors.

## Guardrails

This is composition guidance, not a substitute for component contracts. Do not invent missing Razor parameters or event signatures.
