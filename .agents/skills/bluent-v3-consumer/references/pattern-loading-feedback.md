# Loading and Feedback

## Relevant Bluent components

- Skeleton — locate the exact package, namespace and API in COMPONENT-INDEX.md.
- Spinner — locate the exact package, namespace and API in COMPONENT-INDEX.md.
- AppBusyIndicator — locate the exact package, namespace and API in COMPONENT-INDEX.md.
- ProgressBar — locate the exact package, namespace and API in COMPONENT-INDEX.md.
- MessageBar — locate the exact package, namespace and API in COMPONENT-INDEX.md.
- Toast — locate the exact package, namespace and API in COMPONENT-INDEX.md.

## Composition recipe

1. Use Skeleton for known content placeholders.
2. Use Spinner/AppBusyIndicator for indeterminate work.
3. Use ProgressBar for measurable completion.
4. Use MessageBar for persistent status and Toast for transient feedback.

## Guardrails

This is composition guidance, not a substitute for component contracts. Do not invent missing Razor parameters or event signatures.
