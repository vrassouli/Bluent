# Responsive Layout

## Relevant Bluent components

- Stack — locate the exact package, namespace and API in COMPONENT-INDEX.md.
- TileLayout — locate the exact package, namespace and API in COMPONENT-INDEX.md.
- SplitPanelContainer — locate the exact package, namespace and API in COMPONENT-INDEX.md.
- MediaQuery — locate the exact package, namespace and API in COMPONENT-INDEX.md.
- Spacer — locate the exact package, namespace and API in COMPONENT-INDEX.md.
- Card — locate the exact package, namespace and API in COMPONENT-INDEX.md.

## Composition recipe

1. Use Stack for straightforward composition, TileLayout for tile placement and SplitPanelContainer for user-resizable regions.
2. Use MediaQuery only by its documented breakpoint/lifecycle contract.
3. Prefer logical CSS properties for direction-aware layout.

## Guardrails

This is composition guidance, not a substitute for component contracts. Do not invent missing Razor parameters or event signatures.
