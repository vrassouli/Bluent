# TileLayout — Bluent v3

> **Bluent v3 development implementation · Issue #481 · unreleased.** This page describes the v3 task branch and must not be read as a released NuGet contract. The existing [2.x TileLayout reference](../../components/tile-layout.md) remains authoritative for released consumers.

## Identity and source

- Package: `Bluent.UI`
- Namespace: `Bluent.UI.Components`
- Markup component: `TileLayout`
- Source: `src/Bluent.UI/Components/TileLayoutComponent/TileLayout.razor` and `TileLayout.razor.cs`
- Styles: `src/Bluent.UI/Styles/Components/_tile-layout.scss`
- Showcase: `/components/tile-layouts` — `src/Bluent.UI.Demo.Pages/Pages/Components/TileLayouts.razor`
- Production InteractiveServer probe: `/compatibility/tile-layouts-server` — `src/Bluent.UI.Demo.SSR/Components/Pages/TileLayoutsServerProbe.razor`
- Production InteractiveWebAssembly probe: `/compatibility/tile-layouts-wasm` — `src/Bluent.UI.Demo.Interactive.Client/Pages/TileLayoutsWebAssemblyProbe.razor`
- Tests: `tests/RegexSampleGeneratorTest/TileLayoutRenderSemanticsTests.cs`
- Design/API: [TileLayout design contract](../design/TILELAYOUT-DESIGN-AND-API-CONTRACT.md)
- Public API/assets: [TileLayout source and asset inventory](../design/TILELAYOUT-API-ASSET-INVENTORY.md)
- Migration: [M69](../design/MIGRATION-IMPACT-LEDGER.md#m69--tilelayout-narrow-container-sizing-and-layout-ownership-issue-481)
- Task Skill: [Bluent v3 TileLayout](../../../.agents/skills/bluent-v3-tilelayout/SKILL.md)

## Purpose and composition

`TileLayout` is a CSS Grid layout primitive for responsive content tiles. It arranges the supplied `ChildContent` into as many columns as fit the available inline size, using the configured preferred minimum track width and gap. It does not own the data or behavior of those children.

```razor
@using Bluent.UI.Components

<TileLayout CellMinWidth="240px" CellGap="var(--spacingHorizontalM)">
    <article>
        <h2>Overview</h2>
        <p>Consumer-owned content.</p>
        <Button Text="Open" />
    </article>
    <article>
        <h2>Activity</h2>
        <p>Another independently meaningful tile.</p>
    </article>
</TileLayout>
```

## Public API

The direct parameter surface is unchanged and verified against the compiled component type.

| Parameter | CLR type | Default | Contract |
| --- | --- | --- | --- |
| `ChildContent` | `RenderFragment?` | `null` | Caller-owned tile/content markup. |
| `CellMinWidth` | `string` | `"300px"` | CSS preferred minimum track width. |
| `CellGap` | `string` | `"1rem"` | CSS Grid gap for both rows and columns. |

The component inherits the shared `BluentUiComponentBase` surface, including `Id`, `Class`, `Style`, and unmatched HTML attributes through `AdditionalAttributes`. It does not introduce new events, callbacks, bindings, enums or methods.

`CellMinWidth` and `CellGap` are CSS values, not numeric design-system enums. Supply valid CSS lengths or CSS custom-property expressions, for example `18rem`, `240px`, `var(--spacingHorizontalM)` or `1.25rem`. The caller's `Class`, `Style`, `dir`, `aria-*`, `data-*` and other unmatched attributes continue to apply to the wrapper.

## Layout behavior

The wrapper remains a generic `div` with class `bui-tile-layout`. Its relevant style contract is:

- `--tile-cell-width` receives `CellMinWidth`.
- `--tile-cell-gap` receives `CellGap`.
- CSS Grid uses `repeat(auto-fill, minmax(min(100%, var(--tile-cell-width)), 1fr))`.
- The root uses `box-sizing: border-box`, `min-inline-size: 0` and `max-inline-size: 100%`.

The inner `min(100%, ...)` constraint lets the first track shrink to the available inline size when a parent is narrower than the requested cell minimum. In normal containers the configured minimum still determines wrapping. The CSS uses logical inline sizing and does not prescribe physical left/right behavior.

## Ownership and accessibility

`TileLayout` adds no `role="grid"`, `role="list"`, `role="listbox"`, generated name, tab stop, active-descendant state or arrow-key model. It does not intercept pointer or keyboard events. Native controls and links inside children remain in normal DOM/tab order and retain their own accessible names and interaction semantics. Consumers should use semantic child markup appropriate to the content.

Loading, empty and error UI, live-region announcements, data fetching, selection, actions and application state are consumer-owned child content. RTL comes from the surrounding `dir` context or an explicit caller attribute; no second RTL state model is added by the component.

There is no JavaScript interop, event subscription, disposal work or interactive render-mode requirement. Static rendering remains valid because the component is a static layout wrapper.

## Explicit non-goals

This issue does not add a column count, breakpoint API, density parameter, per-item span, ordering/reorder/drag behavior, selection model, item provider, data source, loading/empty/error API, virtualization or keyboard grid navigation. Rendering a large `ChildContent` collection remains ordinary Blazor rendering; CSS Grid wrapping is not data virtualization.

## Demo and verification

Use `/components/tile-layouts` to exercise the two supported CSS parameters, LTR/RTL content direction, 6/18/48 child counts, a 320px constrained parent, mixed and nested content, consumer-owned loading/empty/error fixtures, native child actions and the public API table.

Focused source/renderer coverage is in `TileLayoutRenderSemanticsTests`. Build, docs, browser and hosted CI evidence is recorded in [Issue #481 evidence](../quality/evidence/issue-481/README.md). Evidence types are kept separate: HtmlRenderer/source checks do not certify browser layout, browser-emulated forced colors do not certify native OS contrast, and Chromium accessibility inspection does not certify spoken screen-reader behavior.

## Compatibility

No public CLR parameter or inherited API is added, removed or renamed. Existing CSS custom-property names/defaults are retained. The visible layout correction is that an oversized minimum track now shrinks to a narrow parent's available inline size rather than forcing that grid track beyond the available container width. See migration row M69 for the exact behavior and risk statement.
