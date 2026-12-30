# List — API, source and asset inventory

**Issue:** #468
**Baseline:** existing Bluent 2.x source in `src/Bluent.UI/Components/ListComponent/`; migration is restricted to v3 branch work.

## Component and public parameter inventory

| Owner | Public parameter | Type | Original behavior / v3 treatment |
| --- | --- | --- | --- |
| ItemsList | ChildContent | RenderFragment? | Child component collection; preserved |
| ItemsList | SelectionMode | SelectionMode | Single default, Multiple, None; preserved |
| ItemsList | SelectedItemsChanged | EventCallback<IEnumerable<ListItem>> | Selection notification; retained with detached snapshots for direct List interactions |
| ListItem | ChildContent | RenderFragment? | Custom content; preserved and documented as presentational in option/button content |
| ListItem | Data | object? | Consumer data payload; preserved |
| ListItem | Text | string? | Text when ChildContent is absent; preserved |
| ListItem | Icon | IconDefinition? | Optional leading icon; preserved |
| ListItem | Selected | bool | Selection/route state; preserved |
| ListItem | SelectedChanged | EventCallback<bool> | Controlled selection notification; preserved |
| ListItem | OnClick | EventCallback | Optional action callback; preserved |
| ListItem | Href | string? | Native link destination; preserved |
| ListItem | Match | NavLinkMatch | Route matching; preserved |
| ListItem | Size | ListItemSize | Added by issue #524: Small/Medium/Large presentation size; Medium default |
| ListItem | Appearance | ListItemAppearance | Added by issue #524: Standard/Subtle/Outlined presentation; Standard default |

Issue #524 adds two presentation enums and parameters to `ListItem`: `ListItemSize` and `ListItemAppearance`. No new package dependency, drag API, provider, virtualization, hierarchy, or disabled parameter is introduced. Existing inherited `BluentUiComponentBase` parameters continue to apply. `Draggable` is commented out and is not public API; `DndContext` and the private drag-end helper do not create a supported drag contract.

## Internal dependencies and behavior

| Surface | Finding | v3 disposition |
| --- | --- | --- |
| `ItemsList._items` / registration | Child items register during initialization | Maintained; active-item tracking added for roving focus |
| `SelectedItemsChanged` | Existing callback reports selected children | Maintained; direct List user interactions deliver one detached snapshot |
| `NavigationManager.LocationChanged` | Each ListItem observes route changes | Maintained; unsubscribe guaranteed during disposal |
| `AccordionPanel` | Selecting an item may expand its containing Accordion | Preserved by `SetSelectionAsync` |
| `DataList<TItem>` | Inherits ItemsList and overrides `IsSelected` | Legacy renderer selected for derived types; virtual contract preserved |
| `DropdownList` | Uses ItemsList with `role=presentation` and owns keyboard behavior | Legacy renderer retained for presentation role |
| `HierarchyItemBrowser` | Used ListItem child content for labels plus rename/delete actions | Consumer moved to None mode; selection/name action separated from edit/delete |
| Icon registry | Uses existing `IconDefinition` and `Icon` component | No new icon/font asset |
| SCSS | `Styles/Components/_list.scss` | Updated component states, focus, RTL logical spacing, forced colors and reduced motion |
| JavaScript bundle | Existing `Bluent.UI.Scripts` ES module | Added focused list keyboard scroll guard; exported through existing bundle entry |

## DOM modes

- Selection: `div[role=listbox]` and focusable `div[role=option]`, `aria-selected`, `aria-disabled`, roving `tabindex`; multiple selection exposes `aria-multiselectable=true`.
- Navigation: `ul[role=list]`, `li`, `a[href]`, `aria-current=page`.
- Action/static: `ul[role=list]`, `li`, native `button type=button` for OnClick or non-focusable static content.
- Internal legacy composition: original container/item rendering remains for DataList subclasses and DropdownList's `role=presentation` composition.

## CSS and asset inventory

No standalone icon, image, font, token file, SVG or other binary asset is added. Existing Bluent design tokens and icon definitions are reused. The only new JavaScript source is `src/Bluent.UI.Scripts/src/List/ListKeyboard.ts`, bundled by the established script build.

## Migration risk

Potential DOM changes affect consumers that select private `div.listitem` structure or assume the old direct List markup. Public parameters remain unchanged. Direct List navigation now has native `ul/li/a` semantics and selectable List uses listbox/option. Internal DataList and DropdownList composition is intentionally guarded by legacy rendering. The released 2.x branch and package remain untouched.

## Verification obligations

Renderer tests verify all semantic modes, route current state, accessible naming/pass-through attributes, no nested Checkbox in multiple options, legacy presentation composition and public parameter stability. Browser verification must also cover keyboard/focus, callback snapshots, route changes and consumer regression in both supported render modes.
