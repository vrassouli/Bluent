# Breadcrumb (v3)

**Status:** implementation in progress · unreleased
**Issue:** [#467](https://github.com/vrassouli/Bluent/issues/467)
**Related item contract:** [#511 — BreadcrumbItem](https://github.com/vrassouli/Bluent/issues/511)

Breadcrumb presents the current location within a hierarchy. It is a navigation landmark containing an ordered list of consumer-authored items. Use native links for previous levels and identify the current page clearly.

## Installation and namespace

Package: `Bluent.UI`
Namespace: `Bluent.UI.Components`

```razor
@using Bluent.UI.Components
```

## Usage

```razor
<Breadcrumb aria-label="Breadcrumb">
    <BreadcrumbItem Title="Home" Href="/" />
    <BreadcrumbItem Title="Projects" Href="/projects" />
    <BreadcrumbItem Title="Orders" Href="/projects/orders" />
    <BreadcrumbItem Title="Order 42" />
</Breadcrumb>
```

The navigation label is supplied by the consumer through the inherited `AdditionalAttributes` capture. Localize the label to the page language. The component intentionally does not hard-code an English landmark name.

A final item without an `Href` is the current item according to the existing source contract. The exact non-link/current-page markup and current-page ARIA state are coordinated with #511; see [known limitations](#known-limitations).

## Public API

### Breadcrumb

| Member | Type | Default | Description |
|---|---|---|---|
| `ChildContent` | `RenderFragment?` | `null` | Consumer-owned ordered item composition. |
| `Size` | `BreadcrumbSize` | `Medium` | Shared trail sizing: `Small`, `Medium`, or `Large`. |

There is no direct `Items`, `OnClick`, `Overflow`, `AriaLabel`, or route-matching parameter. Do not infer one from examples.

### BreadcrumbItem

The existing source surface, whose independent v3 design/implementation is tracked by #511:

| Member | Type | Default | Description |
|---|---|---|---|
| `Title` | `string` | required | Visible label; marked `EditorRequired`. |
| `Href` | `string?` | `null` | Navigation destination for an ancestor item. |
| `Target` | `string?` | `null` | Native anchor target. |
| `Icon` | `IconDefinition?` | `null` | Optional leading icon. |

The component inherits `Id`, `Class`, `Style`, `AdditionalAttributes`, `Tooltip`, `TooltipContent`, `TooltipPlacement`, `TooltipAppearance`, and `DisplayTooltipArrow`. `Id` is computed by the shared base from a caller-supplied unmatched `id` or generated when absent. Shared base methods include `SetStateHasChanged()` and `DisposeAsync()`.

## Sizing and layout

| Size | Item height | Text token | Icon size |
|---|---:|---|---:|
| Small | 24px | `fontSizeBase200` | 16px |
| Medium | 32px | `fontSizeBase300` | 20px |
| Large | 40px | `fontSizeBase400` | 22px |

The trail remains on one line. The ordered list is horizontally scrollable when its children exceed the available inline size; it does not wrap into multiple rows. Native links remain the keyboard targets. The scrollport reserves a 5px inset on all four sides (with a compensating negative block margin), keeping the complete 2px outline plus 2px offset visible at either horizontal edge and at the top/bottom. The browser probe verifies the focused-link ring geometry at both horizontal scroll limits; no custom keyboard-scroll JavaScript is added.

The horizontal-scroll behavior is a deliberately small family-level fallback. Fluent 2 also describes a collapsed overflow-menu treatment for constrained trails. The current Bluent public API has no overflow-menu, disclosure, or item-collection contract, so no functional ellipsis/menu is implied by this implementation.

## Semantics and interaction

- Breadcrumb renders a `nav` landmark containing an `ol`.
- Give the navigation landmark an accessible name with `aria-label` or `aria-labelledby` supplied by the consumer.
- Ancestor destinations should be native links. Do not replace native navigation with click-only text.
- The breadcrumb pattern has no special arrow-key interaction. Use normal Tab/Shift+Tab traversal and Enter activation for links.
- Separators are decoration, not destinations or focus targets. Their accessible-tree treatment is part of #511.
- Current-page output and `aria-current="page"` are part of the coordinated #511 item contract; do not assume the previous implementation already meets that contract.

## Keyboard focus, contrast, and motion

Keyboard focus on an ancestor link is shown with a 2px solid outline and a 2px offset. The outline uses the shared `--colorStrokeFocus2` token, with the system `Highlight` color as a fallback. The `:focus-visible` treatment is owned by the Breadcrumb root stylesheet so mouse activation does not create an unnecessary persistent focus ring.

In browser forced-colors mode, the focus ring falls back to the system `Highlight` color and retains native forced-color adjustment. Under `prefers-reduced-motion: reduce`, Breadcrumb link transitions are disabled.

The Chrome/Edge evidence includes browser-emulated forced-colors and reduced-motion checks. These are browser media-feature tests, **not** native Windows Contrast Themes/High Contrast acceptance. Spoken NVDA, Narrator and VoiceOver behavior is also not claimed by Chromium accessibility-tree inspection.
## Direction, theme, and motion

Direction follows the host `dir` context. The existing separator icon is mirrored in RTL through the host direction selector; labels and icon spacing use the component's logical inline spacing. The size and color styles use existing Fluent-derived tokens; this task adds no global design token, density, or theme parameter. No JavaScript interaction or custom keyboard listener is owned by the Breadcrumb root.

## Fluent 2 mapping

The family follows the Fluent 2 hierarchy model: a concise trail, a named navigation landmark, ordered structure, native link actions, and a distinct current page. The current API is intentionally smaller than the full Fluent 2 feature guidance. In particular, functional overflow menus, disabled-focusable items, and automatic long-label tooltip/truncation behavior are not claimed.

References:
- [Fluent 2 Breadcrumb usage](https://fluent2.microsoft.design/components/web/react/core/breadcrumb/usage)
- [WAI-ARIA APG Breadcrumb Pattern](https://www.w3.org/WAI/ARIA/apg/patterns/breadcrumb/)

## Known limitations and ownership

1. **BreadcrumbItem semantics are being completed in #511.** The current source renders the current item as an anchor without an href attribute and without aria-current; that is not equivalent to a non-link current-page node. The same item issue owns separator presentation/accessible-tree treatment and the aria-current decision.
2. There is no functional overflow menu or collapsed-item interaction. The ellipsis shown in design annotations is explanatory only. Pointer-tooltip runtime is provided by the shared Tooltip/Popover base and is not included as a verified Breadcrumb-specific behavior in this task.
3. No automatic route matching, label derivation, item collection, arrow-key navigation, breadcrumb-specific callback, or JavaScript lifecycle is provided.
4. Native Windows Contrast Themes, spoken screen-reader testing, and exhaustive browser/viewport visual validation are tracked as evidence gates rather than inferred from HtmlRenderer output.

## Verification

Focused contract tests: `BreadcrumbRenderSemanticsTests` in `tests/RegexSampleGeneratorTest`.

Evidence and exact commands are recorded in [the #467 evidence ledger](../quality/evidence/issue-467/README.md). This page describes unreleased v3 work; the existing 2.x consumer reference remains authoritative for released packages.
