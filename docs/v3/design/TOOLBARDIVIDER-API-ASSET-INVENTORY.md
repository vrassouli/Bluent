# ToolbarDivider — public API and asset inventory (#529)

> Source inventory for the isolated, unreleased v3 implementation; it is not a stable package promise.

## Source and public surface

| Item | Source | Contract |
|---|---|---|
| `ToolbarDivider` | `src/Bluent.UI/Components/ToolbarComponent/ToolbarDivider.cs` | Public component; no direct parameters; semantic primary separator and `MenuDivider` overflow adapter. |
| `OverflowItemComponentBase` | `src/Bluent.UI/Components/OverflowItemComponentBase.cs` | Supplies `RenderContext` and parent `Overflow` cascading parameters and switches render mode. |
| `OverflowRenderContext` | `src/Bluent.UI/Components/OverflowComponent/OverflowRenderContext.cs` | Existing `RenderOverflowMenuItem` mode flag. |
| `Overflow` | `src/Bluent.UI/Components/OverflowComponent/Overflow.razor(.cs)` | Existing `Orientation` (`Horizontal` default), responsive measure/relocation and shared overflow surface. |
| `MenuDivider` | `src/Bluent.UI/Components/MenuListComponent/MenuDivider.cs` | Decorative, `aria-hidden` menu separator; filters structural and interactive attributes. |
| `Toolbar` | `src/Bluent.UI/Components/ToolbarComponent/Toolbar.razor(.cs)` | Owns toolbar role/orientation and keyboard/focus behavior. |

## Direct and inherited parameters

`ToolbarDivider` declares no direct `[Parameter]` properties. It does not add Orientation, Size, Label, Disabled, click, selection or keyboard APIs.

Inherited from `Bluent.Core.BluentComponentBase`:

- `Id : string`
- `Class : string`
- `Style : string`
- `AdditionalAttributes : Dictionary<string, object>`

Inherited from `Bluent.UI.Components.BluentUiComponentBase`:

- `Tooltip : string?`
- `TooltipContent : RenderFragment?`
- `TooltipPlacement : Placement` (Top default)
- `TooltipAppearance : PopoverAppearance` (Default)
- `DisplayTooltipArrow : bool` (false default)

The parent `Overflow.Orientation` and `OverflowRenderContext` are cascading parameters from the existing base, not direct consumer parameters declared by ToolbarDivider.

## Attribute routing

| Attribute source | Primary Toolbar row | Overflow menu |
|---|---|---|
| `Id` / `id` | Forwarded to the primary separator. | Not reused; MenuDivider retains its own generated ID. |
| `Class` | Merged with `toolbar-divider` and orientation class. | Passed to `MenuDivider`, merged with `menu-divider`. |
| `Style` | Forwarded. | Forwarded. |
| Safe `AdditionalAttributes` | Forwarded after reserved filtering. | Forwarded to MenuDivider; MenuDivider applies its own reserved-attribute filtering. |
| `role`, `aria-orientation`, `aria-hidden`, `tabindex`, `contenteditable`, `accesskey`, `on*` | Filtered; primary semantics are component-owned. | Filtered by the existing MenuDivider contract. |

No consumer dictionary is mutated. The primary `Id` is not duplicated into the simultaneous overflow representation.

## Semantics, styling and assets

- Primary `role="separator"`; `aria-orientation` is perpendicular to the parent Toolbar's item flow.
- Overflow uses decorative `MenuDivider` with `aria-hidden="true"`; not a menuitem or tab stop.
- Styles: `src/Bluent.UI/Styles/Components/_toolbar-divider.scss`, imported by `Styles/Components/components.scss` and compiled to `Styles/Components/components.css`.
- Existing tokens: `fontFamilyBase`, `fontSizeBase200`, `fontWeightRegular`, `lineHeightBase200`, `colorNeutralForeground2`, `strokeWidthThin`, `colorNeutralStroke2`; forced-colors fallback uses `CanvasText`.
- No new icon, font, image, global token, JS module, interop export, DI registration, package or localization resource.

## Demo and tests

- Demo route: `/components/toolbars`; source `src/Bluent.UI.Demo.Pages/Pages/Components/Toolbars.razor`.
- Focused tests: `tests/RegexSampleGeneratorTest/ToolbarDividerRenderSemanticsTests.cs`.
- Parent family tests: `tests/RegexSampleGeneratorTest/ToolbarRenderSemanticsTests.cs`.
- Evidence: `docs/v3/quality/evidence/issue-529/README.md`.
