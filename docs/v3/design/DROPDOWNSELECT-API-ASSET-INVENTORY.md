# DropdownSelect — public API, callback, type and asset inventory (#463)

> Source-audited snapshot for the isolated v3 task branch `v3/issue-463-dropdownselect`. This is not a released 2.x or stable v3 consumer contract.

## Package and namespace

- Package: `Bluent.UI`
- Namespace: `Bluent.UI.Components`
- Component source: `src/Bluent.UI/Components/DropdownSelectComponent/` and `src/Bluent.UI/Components/DropdownListComponent/`
- The 2.x consumer reference remains authoritative for released packages.

## `DropdownSelect<TValue>` — direct public API

| Member | CLR type | Default / contract |
|---|---|---|
| `DropdownPlacement` | `Placement` | `Placement.BottomStart` |
| `CanClear` | `bool` | `true`; enables the single clear Button and per-Tag dismissal |
| `EmptyMessage` | `string` | localized `Select...` when empty |
| `Dropdown` | `RenderFragment?` | `[EditorRequired]`; consumer-owned popup fragment |
| `Options` | `IEnumerable<DropdownOption<TValue>>` | `[EditorRequired]`; parent-owned selected-value snapshot |
| `ClearOption` | `EventCallback<TValue?>` | requests clearing the supplied selected value; parent owns the actual state change |

Public methods declared on `DropdownSelect<TValue>`:

| Method | Return | Behavior |
|---|---|---|
| `Close()` | `void` | closes its Popover; does not mutate the selected values |
| `Refresh()` | `void` | requests a refresh of the detached Popover surface |

The trigger is one stable native `Button` instance across empty, single-value and multi-value presentations; the selected-value Tags and single clear Button are sibling controls.

## `DropdownList<TItem,TValue>` — direct public API

| Parameter | CLR type | Default / contract |
|---|---|---|
| `DropdownPlacement` | `Placement` | `Placement.BottomStart` |
| `MaxHeight` | `int` | `180` pixels |
| `HideFilter` | `bool` | `false` |
| `HideClear` | `bool` | `false`; maps to the inner `DropdownSelect.CanClear` behavior |
| `FilterPlaceholder` | `string?` | localized `Search` when empty |
| `Value` | `TValue?` | parent-owned scalar selected value |
| `ValueChanged` | `EventCallback<TValue?>` | scalar value callback |
| `SelectedItemChanged` | `EventCallback<TItem?>` | selected item callback |
| `SelectedItemsChanged` | `EventCallback<IEnumerable<TItem>>` | detached selected-item array snapshot |
| `Values` | `IEnumerable<TValue>` | empty sequence by default; parent-owned multi-select source of truth |
| `ValuesChanged` | `EventCallback<IEnumerable<TValue>>` | detached selected-value array snapshot |
| `EmptyDisplayText` | `string` | localized `Select...` when empty |
| `ItemSize` | `float` | `50` pixels; virtualizer item-size estimate |
| `ItemValue` | `Func<TItem,TValue?>` | `[EditorRequired]`; projects the value from an item |
| `ItemText` | `Func<TItem?,string>` | `[EditorRequired]`; projects the display text |
| `ItemContent` | `RenderFragment<TItem>?` | optional presentational option content |
| `ItemsProvider` | `FilteredItemsProviderDelegate<TItem>` | `[EditorRequired]`; asynchronous filtered/virtualized provider |
| `ItemProvider` | `Func<TValue,TItem>?` | `[EditorRequired]`; resolves parent-supplied values to items for initial/external hydration |
| `Placeholder` | `RenderFragment<PlaceholderContext>?` | optional virtualizer placeholder |
| `EmptyContent` | `RenderFragment?` | optional empty-state content |

Selection callbacks are callback parameters, not .NET `event` declarations. Scalar mode uses `Value`/`ValueChanged`; multi mode is selected through the `ValuesChanged` binding and uses `Values`/`ValuesChanged`. The wrapper resolves initial and externally changed `Values` through `ItemProvider`; callback collections are detached arrays, not references to its internal mutable list.

## Public supporting types

| Type | Kind | Public members / role |
|---|---|---|
| `DropdownOption<TValue>` | public record | `DropdownOption(string Text, TValue? Value)`; the selected-value display model |
| `FilteredItemsProviderDelegate<TItem>` | public delegate | `ValueTask<ItemsProviderResult<TItem>>(FilteredItemsProviderRequest request)` |
| `FilteredItemsProviderRequest` | public readonly struct | constructor `(int startIndex, int count, string? filter, CancellationToken cancellationToken)`; read-only `StartIndex`, `Count`, `Filter`, `CancellationToken` |
| `Placement` | existing shared enum | `Top`, `Bottom`, `Left`, `Right`, `TopStart`, `TopEnd`, `RightStart`, `RightEnd`, `BottomStart`, `BottomEnd`, `LeftStart`, `LeftEnd`; reused, not introduced by #463 |

There are no new public nested types, component-specific enums, custom event-args classes or public event declarations added by #463. `ItemsProviderResult<TItem>` and `PlaceholderContext` are supplied by `Microsoft.AspNetCore.Components.Web.Virtualization`; `CancellationToken` is from the .NET base libraries.

## Inherited public component members

Both components inherit through `BluentUiComponentBase` / `BluentComponentBase`:

- Parameters: `AdditionalAttributes` (captures unmatched attributes), `Class`, `Style`, `Tooltip`, `TooltipContent`, `TooltipPlacement`, `TooltipAppearance`, `DisplayTooltipArrow`.
- Computed identity: `Id` (a caller-provided `id` from unmatched attributes is honored; otherwise Bluent generates one).
- Public base methods: `GetClasses()`, `SetStateHasChanged()`, and async disposal through `DisposeAsync()`. `DropdownList` explicitly overrides the already inherited `DisposeAsync()` to detach its list/trigger keyboard listeners and release its JS module before invoking base cleanup; this is a lifecycle implementation override, not a new consumer-callable method or migration requirement.

`disabled`, `aria-label`, `aria-labelledby`, `aria-invalid`, `dir`, and `data-*` attributes are conveyed through the unmatched-attribute surface as applicable. `DropdownSelect` does not expose a `Value`, `ValueChanged`, `Values`, or `ValuesChanged` parameter; those belong to the `DropdownList` composition.

## Callback and interaction inventory

| Callback parameter | Owning component | Payload |
|---|---|---|
| `ClearOption` | `DropdownSelect<TValue>` | `TValue?` to request clearing one selected value |
| `ValueChanged` | `DropdownList<TItem,TValue>` | `TValue?` scalar selection |
| `SelectedItemChanged` | `DropdownList<TItem,TValue>` | `TItem?` selected item |
| `SelectedItemsChanged` | `DropdownList<TItem,TValue>` | detached `IEnumerable<TItem>` snapshot |
| `ValuesChanged` | `DropdownList<TItem,TValue>` | detached `IEnumerable<TValue>` snapshot |

There is no public `OnSearch`, `OnFilter`, `OnOpen`, `OnClose`, `OnClear`, `OnTagDismiss`, `OnKeyDown`, `Multiple`, or `Size` callback/parameter on `DropdownSelect`. The filter TextField uses wrapper-internal state/provider calls; native Button and Tag own their internal click/keyboard behavior. `Popover` owns disclosure, positioning and dismissal lifecycle.

## ARIA and keyboard ownership

- `DropdownSelect<TValue>`: native Button trigger, `Popover.AccessibleTriggerState=true`, parent/caller accessible name preserved, `aria-haspopup=listbox` and `aria-controls` supplied by the `DropdownList` composition.
- `DropdownList<TItem,TValue>`: named `role=listbox`; rows use `role=option`, `aria-selected`, stable IDs, `aria-posinset`, `aria-setsize`, and a live `aria-activedescendant`. Multi mode sets `aria-multiselectable=true`.
- Listbox focus remains on the viewport. Blazor manages `ArrowDown`, `ArrowUp`, `Home`, `End`, `PageDown`, `PageUp`, `Enter` and `Space`; a component-scoped JS helper suppresses browser default scrolling and scrolls the fixed-size virtualized viewport.
- The listbox wrapper passes option semantics to the existing `ListItem`; its checkbox UI is omitted for these options so an option does not contain nested interactive controls. Other `ItemsList`/`ListItem` consumers keep their normal behavior.
- Generic `DropdownSelect.Dropdown` fragments do not automatically become listboxes or menus and do not inherit `DropdownList`'s keyboard model. `ItemContent` within a listbox option must be presentational, not another Button, link, input or other interactive descendant.

## Localized resources

| Resource file | Keys | Purpose |
|---|---|---|
| `DropdownSelectComponent/Resources/DropdownSelect.resx` | `Select...`, `ClearSelectedValue`, `OpenSelectionList` | English empty value, value-specific clear name, multi-value trigger name |
| `DropdownSelectComponent/Resources/DropdownSelect.fa-IR.resx` | same three keys | Persian translations |
| `DropdownListComponent/Resources/DropdownList.resx` | `Options`, `FilterOptions`, `ClearFilter`, `Search`, `Select...` | English listbox name, filter/clear names, filter placeholder, empty display |
| `DropdownListComponent/Resources/DropdownList.fa-IR.resx` | same five keys | Persian translations |

## Visual, icon and static asset inventory

| Asset | Source | Packaged output / use |
|---|---|---|
| DropdownSelect and DropdownList styles | `src/Bluent.UI/Styles/Components/_dropdown-select.scss` | imported by `src/Bluent.UI/Styles/Components/components.scss`; compiled to `components.css` and `wwwroot/bluent.ui.components.min.css` |
| Scoped list keyboard/scroll helper | `src/Bluent.UI.Scripts/src/DropdownList/DropdownList.ts` | exported from `src/Bluent.UI.Scripts/src/index.ts`; bundled into ESM `bluent.ui.js` and copied to `src/Bluent.UI/wwwroot/bluent.ui.js` |
| Package global script bundle | `src/Bluent.UI.Scripts` build output | `wwwroot/bluent.ui.global.js`; package-wide output, not a component-specific script tag |
| Chevron icon | `FluentIcons.ChevronDown` | generated Fluent icon definition consumed by the stable trigger Button |
| Dismiss icon | `FluentIcons.Dismiss` | generated Fluent icon definition used by clear controls |
| Filter icon | `FluentIcons.Filter` | generated Fluent icon definition used by the filter TextField addon |

No new image, SVG file, font file, global design token, or standalone static file is introduced by this issue. Icon definitions use the existing Bluent Fluent icon catalog.

## Tests, demo and evidence assets

- Renderer regression: `tests/RegexSampleGeneratorTest/DropdownSelectRenderSemanticsTests.cs`.
- Shared interactive showcase: `src/Bluent.UI.Demo.Pages/Pages/Components/DropdownSelects.razor`, route `/components/dropdown-selects`.
- Production-published InteractiveServer probe: `src/Bluent.UI.Demo.SSR/Components/Pages/DropdownSelectsServerProbe.razor`, route `/compatibility/dropdown-selects-server`; `<Containers />` is registered before the shared showcase.
- Browser runner/probe: `scripts/quality/run_v3_dropdownselect.ps1`, `scripts/quality/probe_v3_dropdownselect_runtime.mjs`.
- Matrix reports/screenshots: `docs/v3/quality/evidence/issue-463/{chrome-wasm,edge-wasm,chrome-server,edge-server}/`.
- Editable design proposals: owned Penpot file **Bluent v3 Design System**, Page 80, anatomy/API, state/placement and accessibility/responsive/RTL boards.

## Deliberate non-API boundaries

Do not add or document a direct `Size`, `Density`, `Search`, `Filter`, `Multiple`, `ItemsProvider`, `Value`, `ValueChanged`, `Values`, or `ValuesChanged` parameter on `DropdownSelect`. Do not introduce a new public navigation enum, listbox generic Popover behavior, custom focus trap, new icon asset, global token or v2 API change. Provider/filter and scalar/multi selection remain in `DropdownList`; custom popup semantics remain caller-owned.