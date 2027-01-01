# Wizard Workflows

## Relevant Bluent components

- Wizard — locate the exact package, namespace and API in COMPONENT-INDEX.md.
- WizardStep — locate the exact package, namespace and API in COMPONENT-INDEX.md.
- ProgressBar — locate the exact package, namespace and API in COMPONENT-INDEX.md.
- Button — locate the exact package, namespace and API in COMPONENT-INDEX.md.

## Composition recipe

1. Use Wizard and WizardStep for the documented step model.
2. Keep validation and domain submission in the owning form/page.
3. Do not invent navigation events or step registration APIs.

## Guardrails

This is composition guidance, not a substitute for component contracts. Do not invent missing Razor parameters or event signatures.
