# MenuItemGroup — source/API/asset inventory (#527)

**Audit scope:** v3 component source at the issue implementation baseline. Recheck against the exact reviewed commit before closing #527.

## Public component surface

| Member | Kind | Type | Required/default | Notes |
| --- | --- | --- | --- | --- |
| `Title` | Direct parameter | `string` | Required; `EditorRequired` | Visible group heading and accessible-name source. |
| `ChildContent` | Direct parameter | `RenderFragment?` | Optional; null by default | Consumer-supplied MenuItem composition. |
| `Id` | Inherited | `string` | Caller id or generated identity | Group root and derived title id. |
| `Class` | Inherited | `string?` | Optional | Composed with `item-group`. |
| `Style` | Inherited | `string?` | Optional | Applied to root wrapper. |
| `AdditionalAttributes` | Inherited capture | `Dictionary<string, object>?` | Optional | Safe unmatched attributes only; conflicting overrides filtered. |
| Tooltip family | Inherited | Base component members | Existing defaults | No new group-specific Tooltip behavior or focus stop. |

No other direct component parameters or methods are introduced.

## Render and dependency inventory

| Asset | Present? | Owner / decision |
| --- | --- | --- |
| Razor component | Yes | `MenuItemGroup.razor`, one root structural group. |
| Code-behind | Yes | `MenuItemGroup.razor.cs`, direct API and attribute filtering. |
| Sass | Existing only | `_menu-list.scss`, existing `.item-group > .title`; no new CSS rule/token required. |
| JavaScript / TypeScript | No | MenuList/Popover own navigation and popup mechanics. |
| Localization resources | No | Consumer supplies localized Title. |
| Enums / services / DI | No | None introduced. |
| Package references | No | None introduced. |
| Images / icons / static assets | No | Group title is text and children are consumer-owned. |
| Demo | Yes | `Menus.razor`, English multi-group and Persian RTL compositions. |
| Focused tests | Yes | `MenuItemGroupRenderSemanticsTests.cs`. |
