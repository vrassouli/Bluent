# Accordion — Bluent v3 (#469)

> **Implementation in progress · unreleased · task branch only.** This page describes the v3 implementation on `v3/issue-469-accordion`. It does not replace the released [2.x Accordion reference](../../components/accordion.md); 2.x source, assets and packages remain unchanged.

## Purpose

Accordion groups related sections and lets a reader reveal the content they need. Each item has a disclosure trigger, an optional leading icon, an optional independent header action, and a content panel.

- Package: `Bluent.UI`
- Namespace: `Bluent.UI.Components`
- Demo: [`/components/accordions`](../../../src/Bluent.UI.Demo.Pages/Pages/Components/Accordions.razor)
- Source: `src/Bluent.UI/Components/AccordionComponent/`
- Styles: `src/Bluent.UI/Styles/Components/_accordion.scss`

## Quick start

Import the component namespace and the Bluent UI extensions in the app:

```razor
@using Bluent.UI.Components
@using Bluent.UI.Extensions
@using Bluent.UI.Interops.Abstractions
```

Register Bluent once in the application service collection with `builder.Services.AddBluentUI()`.

```razor
<Accordion HeaderAction="AccordionHeaderAction.Toggle">
    <AccordionPanel Header="Order summary" HeaderIcon="@FluentIcons.Receipt" HeadingLevel="3">
        <p>Three items are ready to ship.</p>
    </AccordionPanel>
    <AccordionPanel Header="Shipping address" HeadingLevel="3">
        <p>221B Baker Street</p>
    </AccordionPanel>
</Accordion>
```

Use the application's existing Bluent stylesheet links; Accordion does not add a separate JavaScript asset.

## Public API

### `Accordion`

| Parameter | Type | Default | Contract |
| --- | --- | --- | --- |
| `ChildContent` | `RenderFragment?` | `null` | Contains the `AccordionPanel` items. |
| `HeaderAction` | `AccordionHeaderAction` | `Expand` | Controls whether a header only expands or toggles open/closed. |
| `Multiple` | `bool` | `false` | Allows more than one panel to remain expanded when `true`. |

`AccordionHeaderAction` values:

| Value | Behavior |
| --- | --- |
| `Expand` | Activating a collapsed header expands it. Activating an already expanded header does not collapse it. In that state the trigger exposes `aria-disabled="true"` while remaining in the Tab order. |
| `Toggle` | Activating a header toggles the associated panel between expanded and collapsed. |

### `AccordionPanel`

| Parameter | Type | Default | Contract |
| --- | --- | --- | --- |
| `Header` | `string` | required | Visible disclosure title and accessible name source. |
| `HeaderIcon` | `IconDefinition?` | `null` | Optional decorative leading icon. |
| `HeaderAction` | `RenderFragment?` | `null` | Optional independent action region. Keep interactive content here, not inside the disclosure button. |
| `ChildContent` | `RenderFragment?` | `null` | Panel content. |
| `HeadingLevel` | `int` | `3` | Accessible heading level, clamped to 1–6. Choose the level that matches the consumer page outline. |
| `Expanded` | `bool` | `false` | Current expanded state. |
| `ExpandedChanged` | `EventCallback<bool>` | — | Receives the new expanded state after a transition. Supports `@bind-Expanded`. |
| `DeferredLoading` | `bool` | `false` | Defers rendering `ChildContent` while collapsed. The child subtree is removed on collapse and mounted again on the next expansion. |
| `Disabled` | `bool` | `false` | Disables the disclosure trigger without rewriting `Expanded`; independent `HeaderAction` controls and programmatic methods remain available. Added by #507. |
| `PanelClasses` | `string?` | `null` | Additional classes on the panel container. |
| `ExpandedClasses` | `string?` | `null` | Additional root classes while expanded. |
| `CollapsedClasses` | `string?` | `null` | Additional root classes while collapsed. |
| `ExpandedHeaderClasses` | `string?` | `null` | Additional header-row classes while expanded. |
| `CollapsedHeaderClasses` | `string?` | `null` | Additional header-row classes while collapsed. |

Public methods on `AccordionPanel` are `Expand()`, `Collapse()` and `Toggle()`. They are also callable through a Razor component reference.

The `HeadingLevel` addition from #469 has an exact Release-CLR migration review and regression pin: [Accordion #469 API migration review](../design/ACCORDION-API-MIGRATION-REVIEW.md). The independently tracked `Disabled` extension is specified in [AccordionPanel #507 design/API contract](../design/ACCORDIONPANEL-DESIGN-AND-API-CONTRACT.md) and its [public API/asset inventory](../design/ACCORDIONPANEL-API-ASSET-INVENTORY.md).

### Inherited members

Both components inherit `BluentUiComponentBase` / `BluentComponentBase`. The shared surface includes the computed `Id`, `Class`, `Style`, unmatched `AdditionalAttributes`, and the root tooltip parameters `Tooltip`, `TooltipContent`, `TooltipPlacement`, `TooltipAppearance`, and `DisplayTooltipArrow`. Shared base lifecycle methods are not Accordion-specific API.

The `HeaderAction` names are intentionally different: on `Accordion` it is the `AccordionHeaderAction` behavior enum; on `AccordionPanel` it is a `RenderFragment` for the separate action slot.

## State and rendering behavior

- With `Multiple=false`, expanding one panel collapses any other expanded panel in the same Accordion. This is enforced even if several panels were open before the parent changed to single-open mode.
- With `Multiple=true`, each panel retains its own expanded state. The component does not add a group-level selection or roving-focus model.
- `Expand`, `Collapse`, and `Toggle` are idempotent for a panel already in the requested state. `ExpandedChanged` is raised only when the state changes.
- The panel container is kept in the DOM with its stable ID even while collapsed. This keeps the disclosure's `aria-controls` reference valid.
- `DeferredLoading` controls only the child subtree. When the panel is collapsed its content is removed; when expanded it is rendered again. It is not a cache or a data-loading service.
- `HeaderAction` is a sibling of the disclosure button. Clicking an action does not invoke the panel's disclosure handler.
- `Disabled=true` sets the native `disabled` state on the disclosure button and blocks pointer/keyboard disclosure activation. It does not change `Expanded` and does not disable independent controls inside the separate `HeaderAction` slot. The public `Expand()`, `Collapse()` and `Toggle()` methods remain callable by the owning application.

## Accessibility contract

The header is a native `button type="button"` inside a heading container with `role="heading"` and the configured `aria-level`. The trigger exposes:

- `aria-expanded` for the current state;
- `aria-controls` pointing to the stable panel ID;
- `aria-disabled="true"` only when the panel is expanded in non-collapsible `Expand` mode.

The controlled panel has `aria-labelledby` pointing back to the trigger. A `role="region"` landmark is added for single-open accordions; it is omitted when `Multiple=true` to avoid generating a large set of simultaneously available landmarks. The panel remains labelled in both cases.

The browser provides native Tab / Shift+Tab navigation and Enter / Space button activation. Accordion does not add arrow-key navigation, a roving tab stop, a custom key handler, or a focus trap. The action slot must contain its own accessible controls and remains a separate focus stop. When a collapse hides or removes the currently focused panel subtree, focus is restored to that panel's disclosure button after rendering; collapse does not steal focus when it was already outside the panel.

The disclosure uses a visible `:focus-visible` outline, a system `Highlight` fallback under `forced-colors: active`, and reduced-motion handling. Layout uses logical inline properties for RTL. Consumers remain responsible for choosing an appropriate `HeadingLevel` in the surrounding page outline and for giving icon-only action buttons an accessible name.

## Styling and responsive behavior

The component uses the approved global Fluent-aligned semantic/theme tokens owned by #418. The Figma-only Accordion token collections are draft design references, not shipped CSS variables and not a new global token contract.

There is one supported component row density. No `Size`, `Density`, `Loading`, `Error` or `Orientation` parameter is introduced by this component family. `Disabled` is the scoped AccordionPanel extension from #507; it applies to the disclosure trigger only. Header titles may wrap at narrow widths; the action remains an independent control. CSS uses logical padding/margins, and focus/forced-colors/reduced-motion states remain visible.

## Migration notes

The v3 DOM intentionally replaces the legacy clickable header wrapper with a semantic heading and native disclosure button. Consumers styling private descendants of the old `.header` structure may need to update selectors. Keep using the documented parameters and the existing inherited base attributes; do not make assumptions about private DOM structure.

`HeadingLevel` is an additive v3 parameter. The default is level 3; specify a different level when the accordion is nested under a different page heading. No released 2.x API or asset is changed.

## Design and verification status

- #469 design: [Figma working file](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc).
- #507 AccordionPanel extension: [owned Penpot page 102](https://design.penpot.app/#/view/b64f6665-c9ab-80b5-8008-c4ac99d9d000?page-id=98b14eb3-7de9-80c9-8009-19c6e072fb57).
- Anatomy/API: [board 317:3](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc?node-id=317-3).
- States, themes and responsive: [board 317:40](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc?node-id=317-40).
- Keyboard, accessibility and ownership: [board 317:91](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc?node-id=317-91).
- Editable 16-variant item set: [component set 316:179](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc?node-id=316-179).

The file is a Figma fallback because the correct Bluent v3 Penpot file was not connected to the active design tools. The boards are an engineering proposal, not independent human design approval or pixel-diff certification.

The focused renderer suite passes **13/13**; the full Release solution build passes with **0 warnings / 0 errors**, and the full solution suite passes **557/557** with no failures or skips. The local real-browser matrix passes **88/88** across Chrome/Edge × Debug WebAssembly/Production-published InteractiveServer, including Enter/Space, Tab/action independence, Multiple, DeferredLoading, RTL, 320px/768px, reduced-motion and browser-emulated forced-colors. Both Server runs establish a live SignalR WebSocket (101). Native Windows 11 Contrast Themes, spoken Narrator/NVDA/VoiceOver, exact-head hosted CI and final review remain separate pending gates. See [issue #469 evidence](../quality/evidence/issue-469/README.md).

The implementation is unreleased and remains isolated to `bluent-v3`. Do not publish, deploy, merge to `Dev`/main or update 2.x packages from this task.
