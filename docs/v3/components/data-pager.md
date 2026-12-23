# DataPager — Bluent v3 reference (#476)

> **Status:** PR [#631](https://github.com/vrassouli/Bluent/pull/631) merged into `bluent-v3` on 2026-12-12 as `de9b8379df5b02123aac3cd50e48c730ac742c1f`. The v3 source is integrated but remains unreleased as a NuGet package. The [2.x DataPager reference](../../components/data-pager.md) remains authoritative for released consumers.

## Purpose and ownership

`DataPager` renders a bounded set of page-navigation controls for a paged result set. It supports callback mode for controlled parent state and URL mode for native query-string links.

DataPager owns the visible page window, navigation affordances, callback/link behavior, and accessible navigation semantics. The consuming view or DataGrid owns data acquisition, page size, cancellation, refresh/disposal, totals, virtualization, and loading/empty/error presentation. DataPager does not fetch or mutate records.

## Package and namespace

- Package: `Bluent.UI`
- Namespace: `Bluent.UI.Components`
- Component: `DataPager`

## Public API

The direct public parameter surface remains unchanged (18 parameters):

| Parameter | Type | Default | Description |
| --- | --- | --- | --- |
| `ButtonShape` | `ButtonShape` | `Circular` | Shape passed to every child Button. |
| `ShowFirstPage` | `bool` | `true` | Render the first-page control. |
| `ShowPreviousPage` | `bool` | `false` | Render the previous-page control. |
| `ShowNextPage` | `bool` | `false` | Render the next-page control. |
| `ShowLastPage` | `bool` | `true` | Render the last-page control. |
| `FirstPageText` | `string?` | `null` | Optional visible text for first-page control. |
| `PreviousPageText` | `string?` | `null` | Optional visible text for previous-page control. |
| `NextPageText` | `string?` | `null` | Optional visible text for next-page control. |
| `LastPageText` | `string?` | `null` | Optional visible text for last-page control. |
| `NextButtonIcon` | `IconDefinition?` | `FluentIcons.ChevronRight` | Next-page icon. |
| `PreviousButtonIcon` | `IconDefinition?` | `FluentIcons.ChevronLeft` | Previous-page icon. |
| `FirstButtonIcon` | `IconDefinition?` | `FluentIcons.ArrowPrevious` | First-page icon. |
| `LastButtonIcon` | `IconDefinition?` | `FluentIcons.ArrowNext` | Last-page icon. |
| `PageCount` | `int` | required | Number of pages, not number of records. |
| `Page` | `int` | `1` | Current 1-based page supplied by the host. |
| `PageChanged` | `EventCallback<int>` | no delegate | Receives the proposed 1-based destination in callback mode. |
| `MaxPageButtons` | `int` | `5` | Requested maximum number of visible page-number controls. Effective value is clamped to 1–100. |
| `PageQueryParameter` | `string?` | `null` | Non-empty value selects URL mode and is used as the actual query-string key. |

The component also inherits its normal Bluent base parameters: `Class`, `Style`, `AdditionalAttributes`, and Tooltip settings (`Tooltip`, `TooltipContent`, `TooltipPlacement`, `TooltipAppearance`, `DisplayTooltipArrow`). The root element ID is supplied through the inherited unmatched `id` attribute / base `Id` contract.

## Callback mode

When `PageQueryParameter` is null, empty, or whitespace, controls render as native Buttons.

- With `PageChanged` assigned (including `@bind-Page`), the parent owns `Page`. Clicking a different page awaits `PageChanged.InvokeAsync(destination)` and does not write to the component's `Page` parameter.
- Without `PageChanged`, the component maintains local navigation state initialized from `Page`. The `Page` parameter remains an input and is not mutated.
- Re-selecting the current page does not invoke the callback.

```razor
<DataPager Page="@page"
           PageChanged="@OnPageChangedAsync"
           PageCount="200"
           MaxPageButtons="5"
           ShowFirstPage="true"
           ShowPreviousPage="true"
           ShowNextPage="true"
           ShowLastPage="true"
           aria-label="Orders pages" />
```

## URL mode

A non-empty `PageQueryParameter` selects URL mode. Eligible controls render native anchors, and the configured parameter name is the actual query-string key. Existing unrelated query values (including repeated values) and the URL fragment are preserved. Browser navigation/history and deep links remain native. URL mode does not invoke `PageChanged`.

```razor
<DataPager Page="@(pageFromQuery ?? 1)"
           PageCount="200"
           PageQueryParameter="pageIndex"
           ShowFirstPage="true"
           ShowPreviousPage="true"
           ShowNextPage="true"
           ShowLastPage="true"
           aria-label="URL page navigation" />
```

The host reads `pageIndex` from its route/query parameter and supplies it through `Page`. DataPager does not own route binding.

## Page window and bounds

- A non-positive `PageCount` renders no navigation landmark.
- For a positive page count, the displayed page is normalized into `1..PageCount`; the parent-supplied `Page` value is not mutated.
- `MaxPageButtons` is clamped to `1..100` (default `5`). The visible page-number count is at most the effective maximum and at most `PageCount`.
- The window is centered around the current page where possible and backfilled at the beginning/end so a full window is retained near either edge.
- Rendering work is proportional to the bounded number of page controls, not the total `PageCount`.
- First/previous controls are natively disabled at the first page; next/last controls are natively disabled at the final page.

## Accessibility and keyboard

- The root is a native `<nav>` landmark. A caller-provided `aria-label` or `aria-labelledby` is preserved; otherwise a localized Pagination label is supplied.
- Exactly one page-number control exposes `aria-current="page"`.
- Icon-only first/previous/next/last controls receive localized accessible names. Visible text remains the accessible name when supplied.
- Boundary controls use the native disabled state. Child Buttons/anchors retain their native Tab, Enter, and Space behavior; DataPager introduces no roving tabindex or arrow-key model.
- Icons are decorative within the owning Button; the Button owns the control's accessible name.

## Visual, responsive and direction behavior

- Child controls reuse Bluent Button shape, appearance, focus, hover, pressed, and disabled styling; the current page uses the primary appearance.
- The root and child ButtonGroups wrap rather than clip at narrow widths.
- Directional icons mirror in RTL while numeric page order remains ascending. Logical layout is used; DOM order is not reversed.
- Theme colors and focus states are inherited from shared Button styles; DataPager adds no global design token.

## Localization

The embedded `DataPagerResources` provide English and Persian (`fa-IR`) labels for the navigation landmark and icon-only boundary controls. Consumers may provide visible text through the existing text parameters.

## Explicit non-goals

There is no page-size selector, total-item parameter, automatic data fetch, virtualization parameter, or component-owned loading/empty/error state. These belong to the consuming view or DataGrid.

## Design, migration and evidence

- [DataPager design/API contract](../design/DATAPAGER-DESIGN-AND-API-CONTRACT.md)
- [Migration impact ledger](../design/MIGRATION-IMPACT-LEDGER.md), M65
- [Issue #476](https://github.com/vrassouli/Bluent/issues/476)
- [Issue evidence log](../quality/evidence/issue-476/README.md)

The existing 2.x component and its reference documentation are unchanged. No breaking public parameter change is intended. The exact migration impact and private markup/behavior changes are recorded in M65.


## Verification checkpoint

- Focused `DataPagerRenderSemanticsTests`: 20/20. Full Release solution build: 0 warnings / 0 errors; full Release solution tests: 623/623. English (`en-US`) and Persian (`fa-IR`) embedded resources were resolved through the actual ResourceManager.
- Hosted run [#49023053971](https://github.com/vrassouli/Bluent/actions/runs/49023053971), task head `e138f17081e25d869d81f5b2053175f81bcb0072`: Chrome and Edge × WebAssembly and production InteractiveServer passed 23/23 per cell (92/92 total). The generic browser matrix passed 4/4 and all 68 PR checks passed.
- Retained Windows JSON/screenshots: `docs/v3/quality/evidence/issue-476/browser-windows/`. Browser-emulated forced-colors/reduced-motion and Chromium accessibility-tree inspection are not native Windows Contrast Themes or spoken assistive-technology acceptance.
- Issue-specific evidence is not counted as a Component Lab representative pilot. PR #631 has merged into the unreleased `bluent-v3` integration branch; existing 2.x consumers continue using the 2.x reference.
