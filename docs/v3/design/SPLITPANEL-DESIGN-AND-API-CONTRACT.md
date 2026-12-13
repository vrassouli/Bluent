# SplitPanel · Design and API contract · Issue #480

## Design intent

SplitPanel is a workspace layout primitive, not a data collection. It composes the existing nine region slots while keeping the center flexible. The eight non-center regions have independent resize mode and optional pixel bounds. The design uses Fluent 2 interaction patterns, Bluent theme/focus foundations and logical CSS rather than introducing a second design-token vocabulary.

## Penpot source

File: **Bluent v3 Design System** (`b64f6665-c9ab-80b5-8008-c4ac99d9d000`).

Page 90: `051a1ecc-751a-80d6-8009-16d4003d00c8`.

| Board | Node | Scope |
| --- | --- | --- |
| Anatomy and public contract | `051a1ecc-751a-80d6-8009-16d4006c138c` | Nine regions, separator placement, resize modes, public bounds and method behavior |
| Bounds, responsive and RTL | `051a1ecc-751a-80d6-8009-16d42f4a281b` | Minimum/maximum clamping, unbounded limits, logical inline direction and narrow layouts |
| Keyboard, accessibility and lifecycle | `051a1ecc-751a-80d6-8009-16d42f4f5f7c` | Separator states, keyboard actions, accessible properties, interactive lifecycle and teardown |

The boards are marked `AI REVIEWED · ENGINEERING PROPOSAL`. They were exported and visually inspected; no independent designer sign-off is claimed.

## Public API decisions

- Keep region parameters and the current eight `ResizeMode` parameters.
- Retain all eight nullable `*MaxSize` parameters.
- Add all eight nullable `*MinSize` parameters as additive `int?` component parameters.
- Min/max values are CSS pixels, not CSS strings, percentages or ratios.
- `null` means no explicit bound on that side. For clamping, a missing minimum is zero and a missing maximum is `int.MaxValue`.
- Negative values and `MinSize > MaxSize` are configuration errors; fail early from `OnParametersSet`.
- Pointer drag, keyboard resize and public `SetSize(SplitArea, int)` share a single clamp implementation.
- Do not add public `ItemsProvider`, `Loading`, `EmptyContent`, `ErrorContent`, `Virtualize`, `Orientation`, `Snap`, collapse or persistence APIs to SplitPanel. These are either region-content concerns or unapproved changes.
- Preserve existing public `SetSize` signature and its existing `SplitArea` type identity. Its enum currently resides in an `Internal` namespace; this unusual public API placement is recorded for follow-up rather than changed as an accidental breaking change.

## Interaction and layout behavior

- Center is flexible and never resizable.
- `Auto` is the default. `Fixed` renders no splitter; `Resizable` explicitly enables one.
- A splitter becomes a tab stop only after the region has a measured or explicitly supplied size, avoiding a separator with no `aria-valuenow`.
- A split area uses `width`/`min-width`/`max-width` for inline regions and `height`/`min-height`/`max-height` for block regions.
- Start/End movement uses computed direction. RTL reverses inline pointer and keyboard deltas.
- A missing max must not freeze resizing at the initial measured dimension.
- Pointer movement is tracked by the existing shared `IDomHelper` interop. Pointer-up and pointer-cancel end the active gesture.
- A host-scoped keydown listener suppresses only Arrow/Home/End browser defaults on the separator; Blazor continues to receive the event. It is removed on disposal. Tab remains native.

## Accessibility and localization

Each enabled splitter exposes `role=separator`, `tabindex=0` when its current size is known, `aria-orientation`, localized `aria-label`, `aria-controls`, `aria-valuemin`, optional `aria-valuemax` and `aria-valuenow`/`aria-valuetext`. Use visible `:focus-visible`, logical layout CSS and a forced-colors system outline. English and `fa-IR` resources provide all eight region names plus the current pixel text.

Keyboard: Up/Down for horizontal dividers, Left/Right for vertical dividers, Shift for a 10 px step, Home for effective minimum and End for a configured maximum. Bottom/Footer and RTL Start/End map to visual/logical direction appropriately. No roving focus, focus trap, or Tab interception.

## Content and render-mode ownership

The component arranges its supplied `RenderFragment` regions. Loading/empty/error states, nested forms, collections, virtualized rows and asynchronous data providers belong to region child components. Static SSR renders the initial layout; resizing requires InteractiveServer or InteractiveWebAssembly JS interop. Pointer and keyboard resources are initialized only for interactive rendering and cleaned on disposal.

## Source and review boundary

Source: `src/Bluent.UI/Components/SplitPanelComponent/`.
Styles: `src/Bluent.UI/Styles/Components/_split-panel.scss`.
Interop extension: `src/Bluent.UI.Scripts/src/DomHelper/DomHelper.ts`, `src/Bluent.UI/Services/Abstractions/IDomHelper.cs`, `src/Bluent.UI/Services/DomHelper.cs`.
Demo: `/components/split-panels`.
Focused tests: `tests/RegexSampleGeneratorTest/SplitPanelRenderSemanticsTests.cs`.
Canonical usage: `docs/v3/components/split-panel.md`.

This is an AI-reviewed technical contract. It is not a human designer signature, native assistive-technology result or visual pixel-diff certificate.
