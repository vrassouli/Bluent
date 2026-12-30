# Wizard — Fluent 2 design and API contract (#479)

> **AI-reviewed engineering proposal · owned Penpot · DRAFT.** Delegated source/design review is recorded; no human designer signature is implied. Not a released v3 consumer specification.

## Design provenance

Owned file **Bluent v3 Design System**, Penpot file `b64f6665-c9ab-80b5-8008-c4ac99d9d000`. Page 89 `051a1ecc-751a-80d6-8009-16cbed2a5118` (`89 · Wizard · AI REVIEWED · DRAFT`). Editable boards: anatomy/API `051a1ecc-751a-80d6-8009-16cbed5883ca`; state/lifecycle `051a1ecc-751a-80d6-8009-16cbef73fedf`; accessibility/responsive `051a1ecc-751a-80d6-8009-16cbf25a53ac`. All three boards are marked `AI REVIEWED · SOURCE-ALIGNED · DELEGATED` and were visually inspected against source and behavior. The accessibility/responsive board contains editable RTL inline-start and 320px compact-progress specimens. This is delegated AI review, not a human designer signature or pixel-diff certification; the page and boards remain DRAFT.

## Intent and layout

Wizard presents a finite sequence of related tasks. The application owns data, validation, persistence, routing and business completion; Wizard owns step registry, current progress, built-in navigation requests and focus movement.

- Horizontal (default): progress row above active panel.
- Vertical: progress rail at logical inline-start beside panel.
- At widths <=640px, the vertical layout reflows into a compact horizontal progress sequence above panel.
- Navigation remains a distinct action row after content and wraps without page-level horizontal overflow.

This clarifies/redefines the existing Orientation visual meaning for v3 while retaining parameter name/type/default; see migration entry M67.

## State and lifecycle

`CurrentStep` is zero-based. When `CurrentStepChanged` is supplied it is parent-owned; Wizard awaits the callback and expects the parent to update the bound value. Without a callback, Wizard keeps local current state while accepting intentional external parameter changes. After successful programmatic navigation, focus moves to the active panel.

Next/Previous await the matching consumer callback before requesting a step change; callback exceptions prevent transition. Final-step `OnDone` is awaited only with `SubmitWhenDone=false`; otherwise the final control submits its containing form and OnDone is not called by that control. Cancel delegates to OnCancel only.

Step registration follows display order; later `IndexChanged` callbacks are awaited when insertions/removals reindex siblings. Removing the current step selects a nearest valid survivor and restores focus when possible. `DeferredLoading` keeps the section shell but unmounts inactive child content; child component-local state is therefore not preserved across inactivity.

## Semantics and interaction

- Progress is an ordered list, not a tablist/menu/tree. Only current item exposes `aria-current="step"`.
- Optional direct title navigation uses native buttons. Static title mode has no interactive control.
- Panels are stable named `role=group` sections labelled by their progress item and hidden while inactive.
- Native Tab/Shift+Tab/Enter/Space are retained. No custom arrow keys, roving tabindex or focus trap is introduced.
- Markers are decorative; title provides accessible name. Visually hidden titles remain in the accessibility tree.
- No completed-step state, validator, persistence, async provider, routing or virtualization API is added.

## Theme, direction and responsive behavior

Use existing shared Fluent-derived semantic tokens and logical properties. RTL vertical rail is at inline-start. Long titles wrap only at natural word boundaries. In the compact mobile layout, the progress row stretches across available inline space so common short titles remain on one line rather than breaking inside a word. Visible focus uses the established Bluent button focus-ring variable. Reduced motion disables panel/icon transitions. Forced colors use system Canvas/CanvasText/Highlight values. Browser-emulated forced colors and accessibility-tree inspection are not native OS contrast or spoken AT evidence.

## Public API

Preserve all current direct parameters exactly. Wizard: `ChildContent`, `Orientation`, `DisplayStepTitles`, `StepTitleClass`, `DisplayNavigationButtons`, `NavigateOnStepClick`, `LabelNext`, `LabelPrevious`, `LabelCancel`, `LabelDone`, `SubmitWhenDone`, `CanCancel`, `AllowNext`, `AllowPrevious`, `CurrentStep`, `CurrentStepChanged`, `OnNext`, `OnDone`, `OnPrevious`, `OnCancel`. WizardStep: `Title`, `ChildContent`, `DeferredLoading`, `Index`, `IndexChanged`. Both inherit `AdditionalAttributes`, `Class`, `Style`, `Tooltip`, `TooltipContent`, `TooltipPlacement=Top`, `TooltipAppearance=Default`, `DisplayTooltipArrow=false`, and computed `Id`; public inherited methods include `GetClasses()` and `SetStateHasChanged()`. See `WIZARD-API-ASSET-INVENTORY.md` for source/type/default audit. No size/density, per-step validation, selection, completion, provider, persistence, route or keyboard API is added.

## Fluent alignment crosswalk

| Design decision | Fluent-aligned rationale | Bluent-specific boundary |
| --- | --- | --- |
| Ordered progress list with one current marker | Communicates sequence/current position without implying tabs. | No tablist/tab/aria-selected or roving keyboard. |
| Native controls for optional direct navigation | Native activation and focus behavior. | Opt-in and not a validation mechanism. |
| Parent-owned CurrentStep when bound | Application retains workflow ownership. | No persistence or validation policy. |
| Stable named panel shell and deferred child | Stable relationships while limiting inactive rendering. | Deferred local child state is disposable. |
| Responsive logical layout and focus/motion support | Reflow, RTL, keyboard focus and motion preference. | Native OS/AT need independent verification. |

## Review record and open gates

AI-performed delegated review completed for source/API compatibility, lifecycle/disposal, anatomy, orientation, CurrentStep ownership, callback ordering/failure, step order, DeferredLoading, panel ID references, focus target, RTL, responsive layout at 390px and 320px, theme, reduced motion and browser-emulated forced colors. The editable Penpot specimens were reconciled against the implementation and reviewed; this is not a human designer sign-off or pixel-diff certification. Remaining evidence boundaries: hosted exact-head CI must pass; Edge is covered only by hosted browser CI, not the local Mac run; native Windows Contrast Themes and spoken Narrator/NVDA/VoiceOver remain untested.
