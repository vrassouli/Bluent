# Tab — public API and asset inventory

> Post-merge source/API inventory for Issue #523, integrated into `bluent-v3` via PR #689 on 2026-12-17; the integration remains unreleased.

## Source files

| Concern | Source |
|---|---|
| Child component | `src/Bluent.UI/Components/TabListComponent/Tab.cs` |
| Rendered child item | `src/Bluent.UI/Components/TabListComponent/TabListTabItem.razor` and `.razor.cs` |
| Parent component | `src/Bluent.UI/Components/TabListComponent/TabList.razor` and `.razor.cs` |
| Shared item / overflow infrastructure | `src/Bluent.UI/Components/OverflowItemComponentBase.cs` and `src/Bluent.UI/Components/OverflowComponent/` |
| Family styles | `src/Bluent.UI/Styles/Components/_tab-list.scss` |
| Keyboard implementation | `src/Bluent.UI.Scripts/src/TabList/` and `src/Bluent.UI/Interops/TabListKeyboardInterop.cs` |

## Direct parameters

| Name | Source type | Notes |
|---|---|---|
| Text | string | visible label |
| MenuLabel | string? | overflow/title and accessible label when needed |
| Icon | IconDefinition? | decorative icon |
| Href | string? | native link mode |
| Match | NavLinkMatch | route matching |
| Data | object? | caller-supplied record |
| DeferredLoading | bool | defer ChildContent until first selection |
| OnClick | EventCallback | item click callback |
| Orientation | Orientation | child visual orientation |
| ChildContent | RenderFragment? | panel body |
| Actions | RenderFragment? | sibling action region |

Common ID/Class/Style/AdditionalAttributes and Tooltip parameters are inherited. No Tab-local Disabled, Selected, Active, TabIndex or Label parameter exists.

## Asset / token dependencies

Tab does not own an icon catalog or standalone CSS token family. It consumes:
- `IconDefinition` and the `Bluent.UI.Icons` namespace for optional icons.
- Existing TabList styles and appearance/size tokens.
- Shared focus-visible, theme, logical-direction and forced-colors family styles.
- Parent-owned overflow and keyboard interop; do not add a competing local script or global listener.

No new package dependency, public enum, event, JS module, service or CSS design token is introduced by Issue #523.
