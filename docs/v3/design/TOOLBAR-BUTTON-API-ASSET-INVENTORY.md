# ToolbarButton — public API and asset inventory (#522)

> Post-merge source/API inventory for Issue #522; integrated by PR #686 into `bluent-v3` on 2026-12-16. The integration remains unreleased.

## Public surface

| Item | Source / type | Contract |
|---|---|---|
| ToolbarButton | `Components/ToolbarComponent/ToolbarButton.cs` | Public `OverflowItemComponentBase` adapter. |
| ToolbarButtonAppearance | `ToolbarButtonAppearance.cs` | Existing `Default`, `Primary`, `Subtle`. |
| Size | `ButtonSize` | Additive parameter; `Medium` default; `Small`, `Medium`, `Large`; primary Button only. |

Direct parameters: `Text : string`; `MenuLabel : string?`; `Icon : IconDefinition?`; `TextClass : string`; `OnClick : EventCallback`; `Href : string?`; `Dropdown : RenderFragment?`; `ShowDropdownIndicator : bool`; `Toggled : bool?`; `ToggledChanged : EventCallback<bool>`; `DropdownPlacement : Placement` (`Bottom` default); `Appearance : ToolbarButtonAppearance` (`Default` default); `Size : ButtonSize` (`Medium` default).

Toolbar and ToolbarDivider continue to declare no direct parameters. `Id`, `Class`, `Style`, `AdditionalAttributes` and Tooltip are inherited. Disabled is conveyed by Boolean `disabled` in AdditionalAttributes.

## Render paths and asset ownership

| Path | Owner |
|---|---|
| Primary action | Shared `Button`; receives text/text class/icon/href/appearance/size/dropdown/callback/tooltip/toggle and safe attributes. |
| Overflow action | Shared `MenuItem`; receives `MenuLabel ?? Text`, icon, href, callback, dropdown content and visual-only Checked. Does not receive ToolbarButton.Size. |
| Primary visual states | Shared Button/theme tokens plus existing ToolbarButton styles in `src/Bluent.UI/Styles/Components/_toolbar-button.scss`; #522 adds only `small`/`large` modifiers there. |
| Toolbar focus/layout | Toolbar #473; no #522 CSS/JS. |
| Relocation | Overflow #472; no #522 observer/JS. |
| Popup/menu | Popover/MenuList; no #522 portal or keyboard handler. |

No new icon/font/image/package/dependency/service registration/localization provider/JS module/theme token/stylesheet/CSS family is added. Size modifiers are added to the existing ToolbarButton stylesheet; Medium keeps the base style.

## Evidence locations

- Tests: `tests/RegexSampleGeneratorTest/ToolbarRenderSemanticsTests.cs`.
- Demo: `src/Bluent.UI.Demo.Pages/Pages/Components/Toolbars.razor`, `/components/toolbars`.
- Reference: `docs/v3/components/toolbar-button.md`.
- Design/API contract: `docs/v3/design/TOOLBAR-BUTTON-DESIGN-AND-API-CONTRACT.md`.
- Penpot: Bluent v3 Design System, page 112; exact node IDs in the design contract.
- Evidence: `docs/v3/quality/evidence/issue-522/README.md`.
