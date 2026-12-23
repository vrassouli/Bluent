# AccordionPanel — Fluent design and API contract (#507)

> **Delegated AI engineering design review accepted · PR #672 merged into `bluent-v3` on 2026-12-15 · Issue #507 closed / Project #5 Done.** Merge commit `4fc30dee68be412a0d79e9fa99f9554c497ba079` (final PR head `09d830fed09386af006cf29be405d04c1a2d4549`). This remains unreleased v3 source integration, not a stable 2.x or NuGet release. The parent Accordion API and #469 expansion contract remain unchanged.

## Scope and provenance

- Issue: [#507 — AccordionPanel](https://github.com/vrassouli/Bluent/issues/507), child of Epic #416 and coordinated with #469.
- Base: `bluent-v3` at `384a6c9936c4cab7d8a212ad7682d033e054b014`.
- Task branch: `v3/issue-507-accordion-panel`.
- Source-owned Penpot file: [Bluent v3 Design System](https://design.penpot.app/#/view/b64f6665-c9ab-80b5-8008-c4ac99d9d000?page-id=98b14eb3-7de9-80c9-8009-19c6e072fb57), file `b64f6665-c9ab-80b5-8008-c4ac99d9d000`.
- Design page: `102 · AccordionPanel states & contract · #507`, page ID `98b14eb3-7de9-80c9-8009-19c6e072fb57`.
- Anatomy/API board: `98b14eb3-7de9-80c9-8009-19c6e09cb03c`.
- Visual state/theme/responsive board: `98b14eb3-7de9-80c9-8009-19c6e34cf8f5`.
- Keyboard/accessibility/lifecycle board: `98b14eb3-7de9-80c9-8009-19c6e922895d`.
- Existing parent design/API reference: [Accordion #469 contract](ACCORDION-DESIGN-AND-API-CONTRACT.md).

The three editable Penpot boards were visually exported and reviewed by the delegated AI implementation reviewer against the implementation and browser evidence on 2026-12-15. The review corrected two design-only issues before acceptance: Hover/Pressed were made visually distinct from Rest, and the anatomy specimen canvas was enlarged so the expanded-disabled example and note cards no longer clip. The boards are labelled **AI REVIEWED** as an engineering design-to-code parity record. This is not an independent human designer signature or maintainer design-tool approval, exhaustive pixel-perfect comparison to every Fluent 2 reference, native OS contrast test or spoken assistive-technology result.

## API decision

Add exactly one direct public parameter to `AccordionPanel`:

| Member | CLR type | Default | Contract |
|---|---|---:|---|
| `Disabled` | `bool` | `false` | Disables the native disclosure trigger. It does not mutate the current `Expanded` value. |

No parameter is added to `Accordion`; no new event, method, enum, JS module, service or global design token is introduced.

`Disabled` applies to the disclosure action only. The optional `HeaderAction` remains a separate sibling control and is not automatically disabled. This lets a read-only/locked panel still expose an independently authorized action such as refresh or view details. Consumers must separately apply their own action's disabled/authorization rules.

The existing `Expand()`, `Collapse()` and `Toggle()` methods remain application-callable even when `Disabled=true`. `Disabled` is an interaction state for the user-facing disclosure trigger, not an authorization boundary or a programmatic state lock. Applications must enforce authorization and domain invariants in their own command handlers.

## State and interaction decisions

- Native HTML `disabled` is set on the disclosure button. It removes the trigger from sequential keyboard focus and blocks browser pointer/keyboard activation without custom key handlers.
- `aria-expanded` continues to report the actual `Expanded` state. Disabling a panel never silently collapses it.
- Existing `AccordionHeaderAction.Expand` / `Toggle` semantics and single/multiple parent behavior remain unchanged.
- The `HeaderAction` region remains a DOM sibling of the disclosure button and independently focusable.
- A collapse initiated while focus is within the panel causes focus to return to that panel's disclosure trigger after the collapsed DOM has rendered. The component does not move focus when it was outside the panel.
- This focus handoff applies to internal `Collapse()` and externally controlled `Expanded` transitions. It requires no new JavaScript asset.
- `DeferredLoading` continues to unmount the child subtree while collapsed; focus restoration prevents the active element from being silently discarded.

## Semantics and keyboard

Keep the #469 semantic anatomy: a heading wrapper contains a single native disclosure button; the button exposes `aria-expanded` and `aria-controls`; the stable panel shell exposes reciprocal `aria-labelledby`. The `HeaderAction` sibling is never nested inside the disclosure button.

No arrow-key navigation, roving tabindex, menu/tablist/radio role, keydown interception or focus trap is added. Browser-native Tab / Shift+Tab / Enter / Space semantics remain the interaction model. Disabled is represented by native HTML state; do not substitute `aria-disabled` on an otherwise operable button.

## Visual and localization rules

- Disabled uses the existing `colorNeutralForegroundDisabled` semantic token and native cursor treatment; forced-colors uses the system `GrayText` value.
- Hover/pressed presentation must not override disabled state.
- Preserve Light/Dark theme tokens, `:focus-visible`, system `Highlight` fallback, reduced-motion behavior and logical CSS for RTL.
- At narrow widths, header text may wrap and the independent action may reflow without horizontal page overflow.
- Persian and mixed-direction content must remain legible; do not create a new component-specific font, color or spacing token.

## Acceptance boundaries

The implementation is reviewed against the owned Penpot draft and existing #469 visual/semantic contract. The evidence record must distinguish HtmlRenderer results, actual browser pointer/keyboard/focus checks, browser forced-colors emulation, native OS contrast and spoken AT. Never label one as another. The source change remains isolated to unreleased v3; no stable `Dev`, `main`, 2.x documentation/package, deployment or NuGet release is included.
## Post-merge evidence addendum (2026-12-23)

PR #672 merged into `bluent-v3` on 2026-12-15 and Issue #507 is closed (Project #5 Status `Done`). The original Chrome/Edge × WASM/production InteractiveServer evidence passed 112/112. A separate fresh native Windows 11 High Contrast Black / headed Edge / production InteractiveServer run passed 30/30; disabled disclosure text mapped to system `GrayText`, focus remained visible as a solid 2px outline, and all network/JS checks passed. Windows High Contrast was restored exactly to its original disabled High Contrast White state. Evidence is copied under `docs/v3/quality/evidence/issue-424/runtime/m80-accordion/`.

The design boards and implementation carry delegated AI engineering design-to-code review. This is not independent human designer sign-off or exhaustive pixel-diff certification. No spoken Narrator/NVDA/VoiceOver result is claimed.