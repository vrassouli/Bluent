# Forms and Validation

## Relevant Bluent components

- TextField — locate the exact package, namespace and API in COMPONENT-INDEX.md.
- NumericField — locate the exact package, namespace and API in COMPONENT-INDEX.md.
- DateField — locate the exact package, namespace and API in COMPONENT-INDEX.md.
- TimeField — locate the exact package, namespace and API in COMPONENT-INDEX.md.
- SelectField — locate the exact package, namespace and API in COMPONENT-INDEX.md.
- Checkbox — locate the exact package, namespace and API in COMPONENT-INDEX.md.
- RadioGroup — locate the exact package, namespace and API in COMPONENT-INDEX.md.
- Switch — locate the exact package, namespace and API in COMPONENT-INDEX.md.
- MaskedField — locate the exact package, namespace and API in COMPONENT-INDEX.md.
- OtpField — locate the exact package, namespace and API in COMPONENT-INDEX.md.

## Composition recipe

1. Choose fields by value semantics.
2. Use EditForm and the documented Blazor validation integration.
3. Read each field reference for TValue, Value/ValueChanged, parsing, culture and keyboard behavior.
4. Do not assume a universal Value/OnChange signature.

## Guardrails

This is composition guidance, not a substitute for component contracts. Do not invent missing Razor parameters or event signatures.
