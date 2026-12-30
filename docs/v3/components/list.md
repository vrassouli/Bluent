# List

**Issue:** [#468 — List](https://github.com/vrassouli/Bluent/issues/468)
**Package:** `Bluent.UI`
**Namespace:** `Bluent.UI.Components`
**Components:** `ItemsList`, `ListItem`

List is a flat collection family. It supports selectable options, navigation links, and non-selectable action/static rows. It is not a hierarchical Tree and is not the provider-backed `DataList<TItem>`.

## Public API

The `ItemsList` collection API remains unchanged. Issue #524 adds presentation-only size and appearance options to `ListItem`; selection and semantic ownership remain with the existing list contract.

### ItemsList

| Parameter | Type | Default / purpose |
| --- | --- | --- |
| `ChildContent` | `RenderFragment?` | Child `ListItem` components |
| `SelectionMode` | `SelectionMode` | `Single`; also supports `Multiple` and `None` |
| `SelectedItemsChanged` | `EventCallback<IEnumerable<ListItem>>` | Receives a snapshot of the selected items |

### ListItem

| Parameter | Type | Purpose |
| --- | --- | --- |
| `ChildContent` | `RenderFragment?` | Custom presentational content |
| `Data` | `object?` | Consumer data associated with the row |
| `Text` | `string?` | Text content when ChildContent is not supplied |
| `Icon` | `IconDefinition?` | Optional leading icon |
| `Selected` | `bool` | Selected state |
| `SelectedChanged` | `EventCallback<bool>` | Selected-state notification |
| `OnClick` | `EventCallback` | Optional item action |
| `Href` | `string?` | Native navigation destination |
| `Match` | `NavLinkMatch` | Route matching; defaults to prefix matching |
| `Size` | `ListItemSize` | `Small` (32px), `Medium` (40px, default), `Large` (48px) |
| `Appearance` | `ListItemAppearance` | `Standard` (default), `Subtle`, `Outlined` |

Inherited Bluent component parameters (including `Id`, `Class`, `Style`, and unmatched HTML attributes) remain available. `Size` and `Appearance` affect only row presentation; they do not change selection, navigation, keyboard or ARIA behavior. Disabled remains the native unmatched HTML boolean attribute, not a dedicated parameter.

## Semantic modes

### Single selection

Use the default `SelectionMode.Single` when one option is selected at a time.

```razor
<ItemsList aria-label="Workspace sections"
           SelectedItemsChanged="OnSelectedItemsChanged">
    <ListItem Text="Documents" Icon="@FluentIcons.Document" @bind-Selected="documentsSelected" />
    <ListItem Text="Shared" Icon="@FluentIcons.People" @bind-Selected="sharedSelected" />
    <ListItem Text="Archive" Icon="@FluentIcons.Archive" @bind-Selected="archiveSelected" />
</ItemsList>
```

`Selected` is a controlled parameter. Bind it (or handle `SelectedChanged`) so the parent reflects state changes; a literal `Selected` value is reapplied when the parent renders. The root is a named `div[role=listbox]`; children are `div[role=option]`. The selected state is exposed through `aria-selected`, and exactly one enabled option participates in the Tab sequence. ArrowUp/ArrowDown move focus and selection; Home/End move to the first/last enabled option. Space selects the active option. The list does not assign a special action to Enter.

### Multiple selection

```razor
<ItemsList SelectionMode="SelectionMode.Multiple"
           aria-label="Choose categories"
           SelectedItemsChanged="OnSelectedItemsChanged">
    <ListItem Text="Books" @bind-Selected="booksSelected" />
    <ListItem Text="Music" @bind-Selected="musicSelected" />
    <ListItem Text="Video" @bind-Selected="videoSelected" />
</ItemsList>
```

The root adds `aria-multiselectable="true"`. ArrowUp/ArrowDown and Home/End move the active option without changing the selection. Space toggles the active option. The visual check marker is decorative and does not introduce a nested Checkbox or extra tab stop.

### Navigation

Use `Href` for destinations. Navigation items are rendered as native links inside a native list.

```razor
<ItemsList SelectionMode="SelectionMode.None"
           aria-label="Component documentation">
    <ListItem Text="Lists" Href="/components/lists" Match="NavLinkMatch.All" />
    <ListItem Text="Buttons" Href="/components/buttons" />
</ItemsList>
```

Native link behavior is retained, including browser modifier-click and normal Tab/Enter activation. The active URL match is exposed as `aria-current="page"`. The component does not replace native link navigation with a custom keyboard model.

### Actions and static rows

Use `SelectionMode.None` for an action or informational collection.

```razor
<ItemsList SelectionMode="SelectionMode.None"
           aria-label="Available actions">
    <ListItem Text="Refresh" OnClick="RefreshAsync" />
    <ListItem Text="Last updated: just now" />
</ItemsList>
```

The root is `ul[role=list]`, each item is an `li`. An item with `OnClick` renders a native `button type=button`; a static item is non-focusable content. An `Href` item remains a native anchor.

### Size and appearance

`ListItemSize` provides Small (32px), Medium (40px, default) and Large (48px). `ListItemAppearance` provides Standard (default), Subtle and Outlined. These are independent: any size can be combined with any appearance. The parameters affect the item presentation only; `ItemsList` continues to own collection semantics and selection. Use the native `disabled` HTML boolean attribute for disabled items.

```razor
<ItemsList SelectionMode="SelectionMode.None" aria-label="Document actions">
    <ListItem Text="Compact" Size="ListItemSize.Small" />
    <ListItem Text="Default subtle" Appearance="ListItemAppearance.Subtle" />
    <ListItem Text="Large outlined" Size="ListItemSize.Large"
              Appearance="ListItemAppearance.Outlined" />
    <ListItem Text="Unavailable" Href="/reports" disabled />
</ItemsList>
```
## Content and accessibility

- Give each listbox or navigation/action collection an accessible name with `aria-label` or `aria-labelledby`.
- Treat `ChildContent` inside a listbox option as presentational. Do not put links, buttons, inputs, or other interactive descendants inside an option.
- In `SelectionMode.None`, put an action on `ListItem.OnClick` or use the native link path through `Href`; do not place a second interactive control inside the generated action button.
- A disabled option can be supplied with the unmatched `disabled` attribute. It is announced with `aria-disabled`, skipped by roving focus and ignored by the selection handler.
- Focus-visible rings, logical spacing, RTL, reduced motion and forced-colors styles are included in the component stylesheet. Validate the final host theme and browser when overriding component styles.
- The component subscribes to `NavigationManager.LocationChanged` for route matching and unsubscribes during disposal.

## Composition boundaries

`DataList<TItem>` and `DropdownList` intentionally retain their existing legacy composition renderer. This preserves provider/virtualization selection and the dropdown's managed listbox keyboard model. `HierarchyItemBrowser` uses `SelectionMode.None` and owns its selection/action controls separately.

List does not expose a drag API, item provider, virtualization, nested hierarchy, density parameter, popup or portal behavior. `ListItem` size and appearance are limited to the two presentation enums above; disabled remains an HTML attribute. Use Tree, DataList, NavList or MenuList for their distinct interaction models.

## Related references

- [Design and interaction contract](../design/LIST-DESIGN-AND-API-CONTRACT.md)
- [API and asset inventory](../design/LIST-API-ASSET-INVENTORY.md)
- [Migration impact](../design/MIGRATION-IMPACT-LEDGER.md)
- [Fluent 2 List usage](https://fluent2.microsoft.design/components/web/react/core/list/usage)
- [WAI-ARIA Listbox Pattern](https://www.w3.org/WAI/ARIA/apg/patterns/listbox/)
