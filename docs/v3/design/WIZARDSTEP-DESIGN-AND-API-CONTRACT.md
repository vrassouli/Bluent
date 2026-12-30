# WizardStep — design and API contract (#521)

> **Delegated AI engineering proposal · owned Penpot · DRAFT.** This record is scoped to the independent child panel. It does not change #479's Wizard-level navigation or its public API.

## Provenance

- Owned file: **Bluent v3 Design System**, `b64f6665-c9ab-80b5-8008-c4ac99d9d000`.
- Page 89: `051a1ecc-751a-80d6-8009-16cbed2a5118`.
- Issue #521 board: `9496bca2-43d8-8054-8009-1ad68e97c17a`.
- The Page 89 #479 boards were used as parent context and were not modified by #521.

## Ownership contract

| Concern | Owner | WizardStep responsibility |
| --- | --- | --- |
| Ordered progress list and title item | Wizard | None; supplies the registered title only. |
| Current index, Next/Previous/Done/Cancel | Wizard | Receives current-state query and focus requests. |
| Stage heading text | Consumer fragment and parent title | Fragment is content; `Title` is the parent progress label. |
| Panel root, named group, hidden state, focus target | WizardStep | Stable section shell and semantic relationship. |
| Validation/data/persistence/loading/error/retry | Consumer application | Render as ordinary `ChildContent`. |
| Eager vs deferred fragment mounting | WizardStep | `DeferredLoading` toggles inactive child subtree mounting only. |
| RTL/LTR, responsive composition, theme and reduced motion | Inherited document/parent shared styles | No local direction override or private token. |

## Related #411 defect inventory

The closed [#411 product/API gap inventory](https://github.com/vrassouli/Bluent/issues/411) contains no WizardStep-specific finding. Its navigation and accessible-workflow gaps for Wizard/Menu/TabList are parent/family concerns; Wizard's implementation and those parent behaviors are tracked by #479. For #521, the source-observed child-specific lifecycle defect was failed-initialization cleanup (missing parent caused a second null-reference during disposal); the `_registeredWithWizard` guard and regression tests address that finding. No unrelated #411 component behavior is pulled into this child task.

## Public API freeze

Preserve exactly five direct parameters: `Title:string?=null`, `ChildContent:RenderFragment?=null`, `DeferredLoading:bool=false`, `Index:int?=null`, `IndexChanged:EventCallback<int?>` (default). Preserve inherited Bluent common and Tooltip members. No new public CLR type/member, size/density/appearance/disabled/validation/step-status property, JS module, global token or package dependency.

## Render/interaction contract

- Root is a native `section` with `role=group`, `aria-labelledby` pointing to the parent's matching progress item, `tabindex=-1`, and native `hidden` when inactive.
- The section root forwards unmatched consumer attributes and inherited ID/Class/Style.
- Parent Wizard remains the sole owner of progress/navigation/keyboard/focus movement. No panel-local listeners, arrow-key mapping, focus trap, tab role or extra focus stop.
- `Title` changes call parent `Update()`; registration/reindexing callbacks are awaited; disposal unregisters once through parent `Remove` then base cleanup.
- `DeferredLoading=false` keeps child content mounted in inactive panels. With `true`, inactive child components unmount/recreate while the registered panel shell remains. Keep durable data in parent/model.
- Consumer validation/error/loading/retry content is rendered as supplied; no built-in validation or completion state is inferred.

## Fluent 2 / WAI-ARIA decision

This component is a Bluent child panel extension, not a Fluent tab/panel control. It does not use `role=tabpanel` because the parent progress sequence is an ordered list, not a tablist. A named group panel with a programmatic focus target is retained; native descendants retain their regular tab order. This is aligned with sequential workflow semantics and avoids false tab keyboard expectations.

## Visual matrix and boundaries

The editable Page 89 board records parent-owned current/visited/upcoming progress markers separately from the WizardStep active/inactive/deferred panel shells, 320px layout, LTR and inherited RTL, inherited light/dark/brand theme boundary, semantic relationships, focus target, system-color forced-colors intent and reduced-motion intent. The source has no child Size/Density/Appearance axis; the design therefore shows no invented size or appearance variants. WizardStep has no size or appearance prop, so no independent size/appearance matrix is implied. The rendered panel inherits its container surface and theme; child content follows the existing shared component/tokens. Browser/visual parity remains to be recorded after running the live demo.

## Review boundary

AI engineering/design review will compare the exact Penpot board with the rendered source and behavior. It is not a human designer signature, pixel-diff certification, native OS Contrast Themes verification, or spoken screen-reader acceptance. Those evidence types will be recorded only if actually run.
