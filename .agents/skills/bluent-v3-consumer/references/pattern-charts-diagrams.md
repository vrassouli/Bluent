# Charts and Diagrams

## Relevant Bluent components

- Chart — locate the exact package, namespace and API in COMPONENT-INDEX.md.
- Dataset — locate the exact package, namespace and API in COMPONENT-INDEX.md.
- Title — locate the exact package, namespace and API in COMPONENT-INDEX.md.
- Legend — locate the exact package, namespace and API in COMPONENT-INDEX.md.
- Tooltip — locate the exact package, namespace and API in COMPONENT-INDEX.md.
- Gauge — locate the exact package, namespace and API in COMPONENT-INDEX.md.
- Diagram — locate the exact package, namespace and API in COMPONENT-INDEX.md.
- DrawingCanvas — locate the exact package, namespace and API in COMPONENT-INDEX.md.
- Rect — locate the exact package, namespace and API in COMPONENT-INDEX.md.
- Line — locate the exact package, namespace and API in COMPONENT-INDEX.md.

## Composition recipe

1. Use Chart/Dataset for quantitative series and Gauge for one bounded value.
2. Use Diagram/DrawingCanvas for editable geometry.
3. Do not treat canvas output as an accessible data table.

## Guardrails

This is composition guidance, not a substitute for component contracts. Do not invent missing Razor parameters or event signatures.
