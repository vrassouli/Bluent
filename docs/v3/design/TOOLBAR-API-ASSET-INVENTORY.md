# Toolbar — public API and asset inventory (#473)

> Source inventory for the unreleased v3 task branch; not a stable package promise.

## Source and public types

| Item | Source | Contract |
|---|---|---|
| Toolbar | Components/ToolbarComponent/Toolbar.razor(.cs) | Public host; inherits Overflow; no direct parameters. |
| Overflow | Components/OverflowComponent/Overflow.razor(.cs) | Public abstract base; ChildContent and Orientation (Horizontal default). |
| OverflowItemComponentBase | Components/OverflowItemComponentBase.cs | Public abstract item base. |
| ToolbarButton | Components/ToolbarComponent/ToolbarButton.cs | Primary Button and Overflow MenuItem adapter. |
| ToolbarDivider | Components/ToolbarComponent/ToolbarDivider.cs | Primary semantic separator and Overflow MenuDivider adapter. |
| ToolbarButtonAppearance | Components/ToolbarComponent/ToolbarButtonAppearance.cs | Default, Primary, Subtle. |
| OverflowRenderContext | Components/OverflowComponent/OverflowRenderContext.cs | Public composition support type. |

## ToolbarButton direct parameters

Text : string; MenuLabel : string?; Icon : IconDefinition?; TextClass : string; OnClick : EventCallback; Href : string?; Dropdown : RenderFragment?; ShowDropdownIndicator : bool; Toggled : bool?; ToggledChanged : EventCallback<bool>; DropdownPlacement : Placement (Bottom default); Appearance : ToolbarButtonAppearance (Default default); Size : ButtonSize (Medium default; added by #522).

Toolbar and ToolbarDivider continue to add no direct public parameters. ToolbarButton #522 adds only the per-command `Size : ButtonSize` parameter; all prior ToolbarButton parameters and enum values remain unchanged. Preserve inherited Bluent base/Tooltip members. No public Toolbar-root parameter, enum member, event, callback, method or constructor is added. See the standalone [ToolbarDivider #529 contract](TOOLBARDIVIDER-DESIGN-AND-API-CONTRACT.md) and [API/asset inventory](TOOLBARDIVIDER-API-ASSET-INVENTORY.md) for inherited-attribute routing, protected separator semantics and MenuDivider overflow mapping.

See the independent [ToolbarButton #522 API/design inventory](TOOLBAR-BUTTON-API-ASSET-INVENTORY.md) for per-command Size. This is not a Toolbar root Size or Density parameter.

## Semantics and asset ownership

- Toolbar root: div.bui-toolbar[role=toolbar], aria-orientation.
- Primary actions: Button; Overflow actions: MenuItem.
- Primary icon-only name: MenuLabel fallback unless caller supplied aria-label/aria-labelledby.
- Primary divider: role=separator with orientation perpendicular to Toolbar axis; Overflow divider: MenuDivider.
- Overflow owns ResizeObserver and menu MutationObserver. Popover owns positioning/dismiss/focus restore. MenuList owns menu key traversal.
- New JS: src/Bluent.UI.Scripts/src/Toolbar/ToolbarKeyboard.ts.
- Interop: src/Bluent.UI/Interops/ToolbarKeyboardInterop.cs.
- Export: src/Bluent.UI.Scripts/src/index.ts.
- Styles: _toolbar.scss, _toolbar-button.scss, _toolbar-divider.scss.
- Demo: src/Bluent.UI.Demo.Pages/Pages/Components/Toolbars.razor.
- Tests: tests/RegexSampleGeneratorTest/ToolbarRenderSemanticsTests.cs.

No new font/icon/image/package/service-registration/global-theme-token is added.
