# ToolbarButtonItem — Public API / source / asset inventory

**Issue #528 · package `Bluent.UI` · standalone legacy public component · unreleased v3**

## Public symbol and parameters

| Symbol | Declared contract | Source |
|---|---|---|
| `ToolbarButtonItem` | public partial Razor component; `BluentUiComponentBase` | `src/Bluent.UI/Components/ToolbarComponent/ToolbarButtonItem.razor(.cs)` |
| `Text` | `string` | `ToolbarButtonItem.razor.cs` |
| `MenuLabel` | `string?`; public compatibility parameter, currently unused by Razor markup | `ToolbarButtonItem.razor.cs` |
| `Icon` | `IconDefinition?` | `ToolbarButtonItem.razor.cs` |
| `OnClick` | `EventCallback` | `ToolbarButtonItem.razor.cs` |
| `Dropdown` | `RenderFragment?` | `ToolbarButtonItem.razor.cs` |
| `Appearance` | `ToolbarButtonAppearance`, default `Default` | `ToolbarButtonItem.razor.cs` |

Inherited members: `Id`, `Class`, `Style`, `AdditionalAttributes`, Tooltip configuration and component identity. No new CLR type/member is added by #528.

## Related runtime dependencies and ownership

| Symbol/asset | Owner | Use |
|---|---|---|
| `BluentUiComponentBase` | Bluent.UI | inherited ID, unmatched attributes, CSS classes and Tooltip lifecycle |
| `ToolbarButtonAppearance` | Bluent.UI | Default / Primary / Subtle visual class selection |
| `Popover` | Bluent.UI | dropdown trigger, positioning, dismissal and popup focus lifecycle |
| `Icon` / `FluentIcons` | Bluent.UI | optional leading icon and chevron disclosure glyph |
| `MenuList` / `MenuItem` | Bluent.UI | optional caller-composed menu semantics; not automatically applied to generic Dropdown |
| `ToolbarButton` (#522) | Bluent.UI | separate modern Overflow-aware Toolbar command API; not a base or dependency of this component |
| `Toolbar` (#473) / `Overflow` | Bluent.UI | separate family ownership; no registration, roving focus or responsive relocation for this type |
| `_toolbar-button.scss` and Popover shared CSS | Bluent.UI | existing component/shared presentation |

No new CSS file, JS module, service, token, font/icon asset, localization resource or package dependency is introduced.

## Render/identity notes

- No `Dropdown`: one native button.
- Dropdown only: the one native button is also the Popover trigger (`BottomStart`).
- Dropdown plus callback: a primary command and a separate trigger (`BottomEnd`). The caller `Id` is reserved for the trigger; the primary unmatched-attribute bag removes only `id` to avoid duplicate DOM IDs.
- The inherited native `disabled` unmatched attribute disables the primary command and is mirrored to the split trigger. A non-null string value is present under HTML Boolean-attribute rules, including `"false"`; a Boolean false/null is not disabled.
- `MenuLabel` is declared but unused by current Razor markup. Keep it in the public signature without assigning new rendered semantics.

## Consumer discovery and verification routes

- Canonical reference: `docs/v3/components/toolbar-button-item.md`
- Design/API contract: `docs/v3/design/TOOLBAR-BUTTON-ITEM-DESIGN-AND-API-CONTRACT.md`
- Demo: `src/Bluent.UI.Demo.Pages/Pages/Components/ToolbarButtonItems.razor`, route `/components/toolbar-button-items`; production InteractiveServer probe `/compatibility/toolbar-button-items-server` in `src/Bluent.UI.Demo.SSR/Components/Pages/ToolbarButtonItemsServerProbe.razor`
- Focused API/render tests: `tests/RegexSampleGeneratorTest/ToolbarButtonItemContractTests.cs`
- Task Skill: `.agents/skills/bluent-v3-toolbarbuttonitem/SKILL.md`
- Evidence: `docs/v3/quality/evidence/issue-528/README.md`

## Explicit non-goals

No new generic Toolbar item, Overflow adapter, roving-focus/arrow-key model, `role=toolbar`, automatic MenuList wrapper, independent disabled parameter, CSS tokens, JavaScript interop, localization resource or package is introduced. Released 2.x documentation, packages and assets remain unchanged.
