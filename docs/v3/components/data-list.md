# DataList<TItem> — Bluent v3

> **Issue #475 · unreleased v3 work.** The released 2.x API and [current consumer reference](../../components/data-list.md) remain authoritative for released packages. This page records the isolated bluent-v3 task implementation.

## Purpose and ownership

DataList<TItem> is a data-backed, fixed-size virtualized list. It inherits ItemsList and creates a ListItem for each provider/collection record. It remains a distinct family from ItemsList, DataGrid<TItem>, DropdownList<TItem,TValue>, NavList, and MenuList.

The component owns range loading, virtualization state, absolute item-index tracking, selection synchronization, and provider error/empty states. ItemsList owns the shared listbox keyboard model and ListItem owns row/option rendering and disposal.

## Package and namespace

- NuGet package: Bluent.UI
- Namespace: Bluent.UI.Components
- Generic constraint: where TItem : class
- Standard Bluent.UI service registration and theme assets apply; no extra DataList-specific service or global JavaScript registration is required.

~~~razor
@using Bluent.Core
@using Bluent.UI.Components
@using Microsoft.AspNetCore.Components.Web.Virtualization
~~~

## Public contract

The task preserves the existing DataList-owned public surface. Inherited ItemsList parameters such as SelectionMode and SelectedItemsChanged remain available.

| Parameter / method | Type | Default / behavior |
|---|---|---|
| Items | ICollection<TItem>? | Collection-backed source; optional |
| ItemsProvider | ItemsProviderDelegate<TItem>? | Range/cancellation-aware provider; optional |
| ItemsSize | float | 36; finite positive fixed row size |
| ItemTemplate | RenderFragment<TItem>? | Required item content |
| PlaceHolder | RenderFragment<PlaceholderContext>? | Optional virtualizer placeholder; spelling retained |
| EmptyContent | RenderFragment? | Optional empty-state content |
| ItemKey | Func<TItem, object> | Defaults to item itself; supply stable unique identity |
| SelectedData | List<TItem> | Existing mutable selected-record list |
| SelectedItem | TItem? | Current/last selected record |
| SelectedItemChanged | EventCallback<TItem?> | Current/last selected-record callback |
| SelectedDataChanged | EventCallback<List<TItem>> | Receives a detached selected-record snapshot |
| RefreshDataAsync() | Task | Clears provider/index state and refreshes the virtualizer |

No new public parameter, event, enum, or method is introduced by #475.

## Data source and virtualization

Supply exactly one data source:

- Items for an in-memory ICollection<TItem>.
- ItemsProvider for remote or incremental data.

Supplying both is rejected with InvalidOperationException. Supplying neither produces the empty state. The provider receives Blazor's ItemsProviderRequest, including StartIndex, Count, and CancellationToken; return the requested page and total record count in ItemsProviderResult<TItem>. Cancellation is rethrown to the virtualizer and is not converted into a load-error message.

ItemsSize is passed to Virtualize<TItem>.ItemSize; rendered rows must have a predictable fixed height matching that estimate. DataList keeps its virtualized spacer and row elements in a vertical block flow; in Multiple mode the selection affordance is positioned outside row flow so it does not change measured item height. Give DataList a constrained height/scroll viewport through inherited Style or consumer CSS so the virtualizer can observe the visible range. The built-in collection source uses Skip(StartIndex).Take(Count).

When the source reference changes, DataList resets provider state and refreshes the virtualizer. When mutating the same collection instance or changing data behind a provider, call RefreshDataAsync(). That method also rebuilds the key-to-absolute-index map used for keyboard navigation across virtualized ranges.

A provider exception is logged and produces a localized alert. A zero total count produces the localized empty status or supplied EmptyContent. The component reports loading with aria-busy.

## Semantics and keyboard

DataList chooses its semantic pattern from inherited SelectionMode.

### SelectionMode.Single or Multiple

The root is a named role=listbox; every data row uses the shared role=option renderer with aria-selected and shared roving tabindex behavior. Multiple mode additionally exposes aria-multiselectable=true.

- Consumer must provide aria-label or aria-labelledby on DataList.
- Single: ArrowUp/ArrowDown move focus and selection; Home/End move to first/last record and selection follows focus; Space selects the active option.
- Multiple: ArrowUp/ArrowDown and Home/End move focus; Space toggles the active option without changing focus.
- For virtualized records, arrow navigation can cross the currently rendered window; Home/End can request first/last record materialization before focus moves.
- Tab and Shift+Tab are not trapped. Enter retains native browser behavior.
- ItemTemplate must be presentational in selectable modes. Do not put buttons, links, inputs, or other interactive descendants inside a listbox option.

### SelectionMode.None

The root is a semantic role=list and each record is a non-interactive role=listitem. DataList does not treat row clicks as selection. This mode is appropriate for static content and templates containing independently focusable actions such as links or buttons.

## Selection synchronization and callbacks

The legacy synchronization rules are retained:

- On an external SelectedItem change, DataList clears and replaces SelectedData with that item (or clears it when null), including when SelectionMode is Multiple.
- A user single-select change replaces selected data; a multi-select change adds/removes the record by ItemKey.
- SelectedItem becomes the most recently selected item, or the last remaining selected item after removal.
- DataList continues to mutate the current SelectedData list instance for compatibility. It passes a detached list snapshot to SelectedDataChanged, so consumer mutation of the callback argument does not mutate the component's collection.
- Inherited SelectedItemsChanged remains available and receives a detached snapshot of selected ListItem instances.

Use stable, unique ItemKey values. The key is used for Blazor render identity, selected-record matching, and absolute provider-index mapping.

## Styling, localization, and lifecycle

DataList extends the existing List stylesheet rather than introducing a parallel list visual system. Empty/error states use Bluent neutral/semantic theme roles; placeholder, forced-colors, and reduced-motion behavior follow existing component styles. The demo provides a responsive example without adding public styling tokens.

Default empty/error text is localized for English and Persian (fa-IR). DataList reuses the existing ItemsList JS module and virtualized navigation hook. The module is attached only by the shared interactive list lifecycle and released with inherited async disposal. Static prerender does not perform DOM scrolling or interactive keyboard movement; those behaviors require an interactive render mode.

## Demo and evidence

- Interactive showcase: /components/data-lists
- Source: src/Bluent.UI.Demo.Pages/Pages/Components/DataLists.razor
- Focused tests: tests/RegexSampleGeneratorTest/DataListRenderSemanticsTests.cs
- **Accepted delegated AI design review:** [Bluent v3 Design System — Penpot page 88](https://design.penpot.app/#/view/b64f6665-c9ab-80b5-8008-c4ac99d9d000?page-id=b1a7d3e0-32bb-800d-8008-16b55622b804), file ID `b64f6665-c9ab-80b5-8008-c4ac99d9d000`.
  - Anatomy, selection semantics and public API — board `b1a7d3e0-32bb-800d-8008-16b5565bb798`.
  - States, themes and responsive behavior — board `b1a7d3e0-32bb-800d-8008-16b55cc8139a`.
  - Accessibility, keyboard and lifecycle contract — board `b1a7d3e0-32bb-800d-8008-16b5652e3271`.

The three native editable Penpot boards were reviewed against the merged implementation and retained browser evidence. Production-published InteractiveServer/SignalR checks pass 18/18 on Chrome 158 and 18/18 on Edge 159 (36/36 total). A separate headed Edge 159 run under actual Windows High Contrast Black passes 19/19, including native forced-colors:active / prefers-contrast:more; the harness restores original OS settings exactly. See JSON and PNG evidence in `docs/v3/quality/evidence/issue-475/browser-production/` and `docs/v3/quality/evidence/issue-475/native-windows-high-contrast/`. This is an AI-performed design/engineering acceptance, not an independent human designer signature or pixel-diff certification.

## Verification limits

The local DataList demo has been runtime-verified in Chrome 158 and Edge 159 using headless browser sessions with visible document state. Both engines exercised collection single-selection, 1,000-record provider multi-selection, 56px fixed row geometry, End to record 999, Home to record 0, ArrowUp/Down movement and non-wrapping boundaries, provider error/retry with selection retention, and keyboard focus. Responsive checks covered 1280x960 and 390x844; no horizontal overflow was observed. LTR and RTL logical placement, listbox naming/roles, multi-select ARIA, and the absence of nested interactive descendants in options were inspected. Screenshots and the test record are in [issue #475 runtime evidence](../quality/evidence/issue-475/README.md).

Production InteractiveServer behavior and native Windows High Contrast Black are separately verified and documented above. Windows Narrator Speech Recap partially verifies the Single/Multiple list names, option labels/positions, multiselectable/selected state and live selected-count summary; see docs/v3/quality/evidence/issue-475/native-windows-high-contrast/narrator-speech-recap.txt. NVDA/VoiceOver and exhaustive spoken keyboard-navigation acceptance, independent human design approval and raster pixel-diff parity remain unverified. Edge Debug made one development-only request for `/_framework/dotnet-browser-tools/hot-reload-settings.json` that returned 404; production-published browser runs recorded no application HTTP errors. Browser-emulated forced-colors or a DOM accessibility tree are not spoken screen-reader evidence.