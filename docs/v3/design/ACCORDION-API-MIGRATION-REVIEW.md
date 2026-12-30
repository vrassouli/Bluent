# Accordion #469 — compiled public API migration review

> Task-scoped v3-only additive API review · 2026-12-11 · unreleased.

## Decision

Add exactly one public Blazor parameter to `AccordionPanel`:

| Member | Compiled signature | Default | Contract |
|---|---|---:|---|
| `HeadingLevel` | `Int32 | get=True set=True | ParameterAttribute` | `3` | Consumer-selected semantic heading level, normalized to the native ARIA range 1–6. |

The semantic disclosure header is rendered inside a heading container with `role="heading"` and `aria-level`. The level belongs to the consumer's document outline: the same Accordion can be placed beneath an h2, h3 or h4 section depending on its host page. The component cannot reliably infer this from its own visual nesting. A fixed level would force consumers into invalid or misleading heading hierarchies. A default of 3 preserves a useful out-of-box nested-section convention; existing markup remains source/binary compatible and can opt into a different level.

The new property is a Blazor `[Parameter]`, not an event, method, enum or new service. Values outside 1–6 are clamped to 1–6.

## Exact metadata comparison

A temporary Release metadata candidate was generated separately at:

`%TEMP%/bluent-469-public-contracts-323e22477fc646508b9a0745c491bf28.json`

It was structurally compared to the prior canonical `public-component-contracts.json`, with JSON key order and formatting ignored.

| Scope | Previous | Candidate | Difference |
|---|---:|---:|---:|
| Public CLR component types | 140 | 140 | 0 |
| Declared component properties | 825 | 826 | +1 |
| Declared component methods | 201 | 201 | 0 |
| Shared Bluent-owned base contracts | 8 | 8 | 0 |
| Shared-base declared properties | 23 | 23 | 0 |
| Constructors | 139 | 139 | 0 |
| CLR events | 13 | 13 | 0 |

The exact structural diff contains one changed component entry only:

- `Bluent.UI::Bluent.UI.Components.AccordionPanel`: adds `HeadingLevel` with signature `Int32 | get=True set=True | ParameterAttribute`.
- No property is removed or has a changed signature.
- AccordionPanel's base type, methods, fields, constructor and events are unchanged.
- No other component entry changes; no type is added or removed.
- All eight shared-base contracts and the `Scope` map are structurally identical.

The candidate is promoted to the canonical snapshot only after this comparison and the focused regression test below. This is not a blanket snapshot regeneration.

## Compatibility and migration

- Existing Razor use requires no change. `HeadingLevel` defaults to 3.
- Consumers with a different surrounding document outline may set `HeadingLevel="2"`, `"4"` or another integer in the 1–6 range.
- Values outside that range are safely normalized.
- The change is additive and isolated to the unreleased v3 task branch. No released 2.x source, API, docs, assets or packages are changed.
- No additional parameters, methods, enums, shared services or global tokens are authorized by this decision.

## Approval boundary

This review is specific to the maintainer-selected Accordion #469 implementation task and its documented semantic heading requirement. It does not grant blanket approval for API additions in other component families, nor does it resume the wider Component Lab queue or authorize #507.

The canonical snapshot and the compiled-contract regression suite pin the exact property signature and cumulative counts so a later change cannot silently add, remove or mutate this API.
