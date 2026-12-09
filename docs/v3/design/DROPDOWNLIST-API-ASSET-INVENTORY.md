# DropdownList — source/API and asset inventory (#464)

> v3 task-branch inventory · unreleased · source checked against `v3/issue-464-dropdownlist`. This documents the existing API and the scoped fixes; it does not create a new public API.

## Component identity

- Generic component: `DropdownList<TItem, TValue>`, constraint `where TItem : class`.
- Namespace/package: `Bluent.UI.Components` / `Bluent.UI`.
- Razor source: `src/Bluent.UI/Components/DropdownListComponent/DropdownList.razor`.
- Code-behind: `src/Bluent.UI/Components/DropdownListComponent/DropdownList.razor.cs`.
- Wrapper/trigger: `DropdownSelect<TValue>` (`DropdownSelectComponent`).
- Option renderer: `ListItem` nested in `ItemsList` and Blazor `Virtualize<TItem>`.
- JavaScript: `src/Bluent.UI.Scripts/src/DropdownList/DropdownList.ts`.
- Styles: `src/Bluent.UI/Styles/Components/_dropdown-select.scss` (`.bui-dropdown-list-viewport`).
- Localization: `DropdownListComponent/Resources/DropdownList.resx` and `DropdownList.fa-IR.resx`.

## Direct public parameters

| Parameter | CLR type | Default / contract |
|---|---|---|
| `DropdownPlacement` | `Placement` | `Placement.BottomStart` |
| `MaxHeight` | `int` | `180` pixels for popup content wrapper |
| `HideFilter` | `bool` | `false`; hides the filter TextField |
| `HideClear` | `bool` | `false`; maps to `DropdownSelect.CanClear = !HideClear` |
| `FilterPlaceholder` | `string?` | Null/empty becomes localized Search text |
| `Value` | `TValue?` | Parent-owned scalar selection |
| `ValueChanged` | `EventCallback<TValue?>` | Enables scalar two-way binding when supplied |
| `SelectedItemChanged` | `EventCallback<TItem?>` | Selected scalar item snapshot callback |
| `SelectedItemsChanged` | `EventCallback<IEnumerable<TItem>>` | Selected item collection snapshot callback |
| `Values` | `IEnumerable<TValue>` | Empty by default; parent-owned multi-selection source |
| `ValuesChanged` | `EventCallback<IEnumerable<TValue>>` | Its presence selects multi-select mode |
| `EmptyDisplayText` | `string` | Null/empty becomes localized Select... text |
| `ItemSize` | `float` | `50` pixels; estimated virtual row size |
| `ItemValue` | `Func<TItem, TValue?>` | `[EditorRequired]`; extracts stable value |
| `ItemText` | `Func<TItem?, string>` | `[EditorRequired]`; visible text; receives null for unresolved scalar fallback |
| `ItemContent` | `RenderFragment<TItem>?` | Optional presentational row template; no nested interactive controls |
| `ItemsProvider` | `FilteredItemsProviderDelegate<TItem>` | `[EditorRequired]`; supplies virtualized ranges |
| `ItemProvider` | `Func<TValue, TItem>?` | `[EditorRequired]`; resolves externally supplied values |
| `Placeholder` | `RenderFragment<PlaceholderContext>?` | Optional Blazor Virtualize placeholder |
| `EmptyContent` | `RenderFragment?` | Optional empty-result fragment passed to Virtualize |

`ValuesChanged.HasDelegate` determines multi-select mode; there is no separate `Multiple` parameter.

## Provider and callback contracts

`FilteredItemsProviderDelegate<TItem>` returns `ValueTask<ItemsProviderResult<TItem>>` and receives the public readonly `FilteredItemsProviderRequest` struct. Its properties are `StartIndex`, `Count`, `Filter` and `CancellationToken`. Providers should honor the cancellation token where the underlying data source supports cancellation.

Single selection uses `Value`/`ValueChanged`; multi-selection uses `Values`/`ValuesChanged`. `SelectedItemChanged` and `SelectedItemsChanged` report resolved item snapshots. Collection payloads are detached arrays, not the component's mutable internal list. The parent remains the source of truth: callbacks request changes and do not mutate consumer-owned `Value`/`Values` collections.

`ItemProvider` hydrates selected values outside the rendered virtualized window. Multi-value synchronization snapshots `Values`, deduplicates values, detects provider changes and rebuilds the selected item snapshot. Unresolved multi-values are skipped. For scalar values, an unresolved value does not leave the previous selected item visible; the scalar fallback retains the requested value with the text returned by `ItemText(null)`.

## Inherited members

`DropdownList` inherits `BluentUiComponentBase`. The inherited surface includes ID/class/style and unmatched `AdditionalAttributes`, plus Tooltip parameters and lifecycle. `DisposeAsync()` is overridden only to detach this instance's keyboard listeners and JS module before completing base cleanup. These inherited members are not new direct DropdownList parameters.

## Rendered structure and ownership

1. `DropdownSelect<TValue>` owns the trigger Button, selected-value display, clear/Tag sibling controls and shared Popover surface.
2. The generic `Dropdown` fragment contains the optional filter TextField and list viewport.
3. The viewport is the named `role="listbox"` element, `tabindex="0"`, with `aria-multiselectable` only in multi mode and a dynamic `aria-activedescendant`.
4. `ItemsList` is presentational; each virtualized `ListItem` is rendered as an option with index-derived identity, `aria-selected` and logical position/set-size metadata.
5. `ItemContent` belongs inside an option and is presentational. Do not nest Button, anchor, input or other interactive descendants in it.

`DropdownList` owns provider paging/filtering, virtualized option rendering, active option navigation and selection requests. `DropdownSelect`/Popover owns popup placement, open/close, outside/Escape dismissal and focus restoration to the connected trigger. DropdownList adds no duplicate document listener, portal or second focus manager.

## Keyboard and ARIA behavior

The listbox handles ArrowUp/ArrowDown, Home/End, PageUp/PageDown, Enter and Space. The JS module prevents native page scrolling for handled keys and for Up/Down on the trigger. Active navigation is distinct from selected state. `aria-activedescendant` refers to a resolved active option; each rendered option publishes `aria-posinset` and `aria-setsize` for the virtualized collection.

The filter TextField is a separate input with localized accessible names. Escape and popup dismissal remain with Popover, which restores focus to its trigger through the shared lifecycle. Type-ahead matching is not implemented and must not be implied.

The whole control accepts unmatched HTML attributes such as `disabled` and `aria-invalid`. There is **no per-option `Disabled` parameter** in the current `ListItem` or `DropdownList` contract. Do not simulate item-level disabled behavior with a demo-only property.

## Visual state and style inventory

- The listbox viewport has a visible `:focus-visible` outline using the existing Button focus-ring variable and theme fallback.
- Active option highlighting uses existing neutral hover background/foreground tokens.
- Forced-colors styling uses system `Highlight` / `HighlightText` values.
- `ItemSize` controls the Virtualize row estimate; it is not a public visual density token.
- The current implementation has one base dropdown field size and adds no size, density or shape variant API.

## Supporting types and assets

| Asset/type | Source | Role |
|---|---|---|
| `FilteredItemsProviderDelegate<TItem>` | `FilteredItemsProviderRequest.cs` | Virtualized provider callback |
| `FilteredItemsProviderRequest` | `FilteredItemsProviderRequest.cs` | Start index, count, filter and cancellation token |
| `DropdownOption<TValue>` | DropdownSelect source | Selected-value display record consumed by wrapper |
| `PlaceholderContext` | ASP.NET Core Virtualization API | Virtualize placeholder context |
| `DropdownSelect<TValue>` | `DropdownSelectComponent` | Trigger, selected-value surface and Popover owner |
| `ListItem` / `ItemsList` | Shared components | Presentational option row and option collection |
| `DropdownList.ts` | `Bluent.UI.Scripts` | Scroll suppression, trigger navigation guards and virtual-row scroll helper |
| English/fa-IR resources | `DropdownListComponent/Resources` | Filter, empty and clear labels |
| `_dropdown-select.scss` | `Bluent.UI/Styles/Components` | Trigger, popup and viewport styles |

## Explicit exclusions

- No per-option `Disabled` parameter.
- No type-ahead behavior.
- No `Size`, `Density`, `Search`, `Filter`, `Multiple` or new provider API.
- No second popup manager, focus trap, portal, document dispatcher or independent Escape owner.
- No interactive nested descendants in `ItemContent`.
- No changes to the released 2.x component reference or assets.

## #464 implementation changes

- Scalar external `Value` changes synchronize the displayed selected item even when `ValueChanged` is not supplied.
- A stale `ItemProvider` result that resolves to a different value no longer leaves the previous selected item visible.
- Rapid active-index moves cancel the superseded virtualized provider request; older results cannot replace the latest active option. Filter changes and component disposal cancel outstanding requests too.
- Multi-value hydration from #411 was already fixed in #463 PR #610. This task adds regression coverage for provider replacement, duplicate/unresolvable values and preserves that behavior rather than duplicating its implementation.

## Validation checkpoint

- Focused renderer tests: **10/10**.
- `Bluent.UI.Demo.Pages` Release build with `-warnaserror`: 0 warnings / 0 errors.
- Full solution Release build/test and real browser matrix remain pending. See [issue evidence](../quality/evidence/issue-464/README.md).

The existing [2.x DropdownList consumer reference](../../components/dropdown-list.md) remains authoritative for released packages.
