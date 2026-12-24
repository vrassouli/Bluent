# NavItem — public API and asset inventory (#518)

> Source-backed inventory for the completed v3 NavItem task, integrated by PR #678 on 2026-12-16. This remains unreleased v3 work; the 2.x NavList reference is authoritative for released users.

## Public surface

| Member | CLR type | Required/default | Evidence |
|---|---|---|---|
| `Text` | `string` | `[EditorRequired]` | `NavItem.razor.cs` |
| `Icon` | `IconDefinition?` | `[EditorRequired]` | `NavItem.razor.cs` |
| `Href` | `string?` | `null` | `NavItem.razor.cs` |
| `Match` | `NavLinkMatch` | `Prefix` | `NavItem.razor.cs` |
| `ChildContent` | `RenderFragment?` | `null` | `NavItem.razor.cs` |
| `Options` | `RenderFragment?` | `null` | `NavItem.razor.cs` |
| `Expanded` | `bool` | `false` | `NavItem.razor.cs` |
| `ExpandedChanged` | `EventCallback<bool>` | default callback | `NavItem.razor.cs` |
| `AutoCloseDrawer` | `bool` | `true` | `NavItem.razor.cs` |

Inherited API is owned by `BluentUiComponentBase` / `BluentComponentBase`: component identity, computed `Id`, `Class`, `Style`, `AdditionalAttributes` and Tooltip parameters/lifecycle. Native `disabled` comes through `AdditionalAttributes`; it is not declared on NavItem. There are no NavItem-owned Size/Density/Appearance/Orientation parameters.

## Rendered contract

| Condition | Native output / state |
|---|---|
| Enabled leaf with Href | `li` containing anchor with `href`; matching route has `aria-current="page"`. |
| Disabled leaf with Href | `li` containing non-interactive text with disabled semantics; no active `href` or `aria-current`. |
| Expandable item without Href | Native disclosure button with `aria-expanded` and `aria-controls` to nested `ul`. |
| Expandable item with Href | Sibling route anchor and disclosure button. |
| Options supplied | Separate sibling options region. |
| Nested child route matched | Ancestors may expose active-descendant presentation only when an enabled descendant matches. |

## Owned files and build artifacts

| File | Ownership |
|---|---|
| `src/Bluent.UI/Components/NavListComponent/NavItem.razor` | Row DOM, route/disclosure composition, native control semantics. |
| `src/Bluent.UI/Components/NavListComponent/NavItem.razor.cs` | Route matching, expansion callbacks, child registry and lifecycle. |
| `src/Bluent.UI/Styles/Components/_nav-list.scss` | Shared NavList/NavItem style; #518 edits item current/disabled states and long-label wrapping while preserving parent layout/keyboard ownership. |
| `src/Bluent.UI/Styles/Components/components.css` | Generated Sass output; do not hand-edit. |
| `src/Bluent.UI/wwwroot/bluent.ui.components.css` | Generated bundle output. |
| `src/Bluent.UI/wwwroot/bluent.ui.components.min.css` | Generated minified bundle output. |
| `src/Bluent.UI.Demo.Pages/Pages/Components/NavLists.razor` | Runnable NavItem and NavList state showcase at `/components/nav-lists`. |
| `src/Bluent.UI.Demo.Pages/Pages/Components/NavItemInteractionProbe.razor` | Shared live interaction probe with route, disabled and disclosure states plus RTL/LTR switch. |
| `src/Bluent.UI.Demo.SSR/Components/Pages/NavItemInteractiveServerProbe.razor` | Production InteractiveServer route `/compatibility/nav-item-server`. |
| `src/Bluent.UI.Demo.Interactive.Client/Pages/NavItemWebAssemblyProbe.razor` | Production InteractiveWebAssembly route `/compatibility/nav-item-wasm`. |
| `tests/RegexSampleGeneratorTest/NavItemComponentTests.cs` | Child component route/disabled/API regression tests. |
| `tests/RegexSampleGeneratorTest/NavListRenderSemanticsTests.cs` | Parent navigation semantics and interaction contract tests. |

No new icon/font asset, package, public method, event, service or JS module is introduced by #518. NavList, Drawer and NavigationManager retain their existing ownership boundaries.
