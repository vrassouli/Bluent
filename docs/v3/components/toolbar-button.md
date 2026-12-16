# ToolbarButton — Bluent v3 component reference (#522)

> **Unreleased v3 component work.** This reference describes the implementation on `v3/issue-522-toolbar-button`, targeting `bluent-v3`. Existing 2.x Toolbar documentation remains authoritative for released packages.

## Purpose and composition

`ToolbarButton` represents one command, native link, toggle or dropdown trigger within a `Toolbar`. It uses the shared `Button` for its primary representation and shared `MenuItem` when responsive Overflow moves the command into the menu. It owns neither the toolbar's keyboard model nor popup/overflow lifecycle.

## Public API

Package `Bluent.UI` · namespace `Bluent.UI.Components`.

| Parameter | Type | Default / behavior |
|---|---|---|
| `Text` | `string` | Visible primary label. |
| `MenuLabel` | `string?` | Overflow title; icon-only primary accessible-name fallback when caller ARIA naming is absent. |
| `Icon` | `IconDefinition?` | Optional Bluent icon. |
| `TextClass` | `string` | Additional primary Button text class. |
| `OnClick` | `EventCallback` | Command activation callback. |
| `Href` | `string?` | Native link destination. |
| `Dropdown` | `RenderFragment?` | Nested dropdown/menu content. |
| `ShowDropdownIndicator` | `bool` | Primary dropdown indicator. |
| `Toggled` | `bool?` | Null = ordinary Button; true/false = native pressed state on primary Button. |
| `ToggledChanged` | `EventCallback<bool>` | Receives the next primary toggle value. |
| `DropdownPlacement` | `Placement` | `Bottom` default. |
| `Appearance` | `ToolbarButtonAppearance` | `Default` default; `Default`, `Primary`, `Subtle`. |
| `Size` | `ButtonSize` | `Medium` default; `Small`, `Medium`, `Large`; primary Button only. |

Inherited `Id`, `Class`, `Style`, `AdditionalAttributes` and Tooltip members remain available. Disabled is supplied through inherited Boolean HTML `disabled`; there is no direct `Disabled` parameter.

## Size and appearance

`Size` is additive and per command. It forwards the existing `ButtonSize` enum to the primary shared `Button`; it does not add a root Toolbar size/density setting. The default is `Medium`, matching the existing Button default and preserving prior rendering when omitted.

The primary control dimensions are aligned with the shared Button size scale and its default theme metrics. ToolbarButton applies the size-specific values in the existing `src/Bluent.UI/Styles/Components/_toolbar-button.scss` stylesheet:

| ButtonSize | Height | Text | Icon |
|---|---:|---:|---:|
| `Small` | 24 px | 12 px | 16 px |
| `Medium` | 32 px | 14 px | 20 px |
| `Large` | 40 px | 16 px | 22 px |

The implementation adds only `small` and `large` modifiers to the existing ToolbarButton stylesheet; it introduces no separate CSS family, new token or stylesheet. Existing `ToolbarButtonAppearance` values map to the same-named `ButtonAppearance` values.

## Primary and Overflow behavior

The primary representation delegates native button/link activation, disabled behavior, Tooltip, focus-visible styling, size and toggle semantics to `Button`. An icon-only action still requires an accessible name; `MenuLabel` is used only if neither `aria-label` nor `aria-labelledby` is provided by the caller.

The Overflow representation delegates to `MenuItem`, preserving `MenuLabel ?? Text`, icon, href, callback and dropdown content. The menu item uses shared MenuItem row sizing; `ToolbarButton.Size` does not resize a MenuItem row. Primary `Toggled` is native `aria-pressed`; in Overflow it maps to #517's visual-only `MenuItem.Checked` marker under `role=menuitem`. It does not add `aria-checked`, `menuitemcheckbox`, selection semantics or another toggle model.

## Ownership boundaries

- **Toolbar #473:** named toolbar root, orientation, roving focus, arrow/Home/End navigation and RTL direction.
- **Button #428:** native primary action/link, per-button Size, Appearance, disabled state, focus-visible, Tooltip and `aria-pressed`.
- **Overflow #472:** responsive measurement, item relocation and observer lifecycle.
- **Popover / MenuList:** popup placement/dismissal/focus restoration and menu traversal.
- **MenuItem #517:** Overflow `menuitem` semantics, activation guard and visual-only checked marker.

ToolbarButton adds no local key handlers, focus registry, portal, ResizeObserver, MutationObserver, icon asset or theme token.

## Usage

```razor
<Toolbar aria-label="Document actions">
    <ToolbarButton Text="Open" Icon="@FluentIcons.FolderOpen"
                   Appearance="ToolbarButtonAppearance.Primary"
                   Size="ButtonSize.Small" OnClick="@OpenDocument" />
    <ToolbarButton Text="Save" Icon="@FluentIcons.Save"
                   Size="ButtonSize.Large" OnClick="@SaveDocument" />
    <ToolbarButton MenuLabel="Undo" Icon="@FluentIcons.ArrowUndo"
                   Appearance="ToolbarButtonAppearance.Subtle" Tooltip="Undo" />
</Toolbar>
```

The runnable [Toolbars showcase source](../../../src/Bluent.UI.Demo.Pages/Pages/Components/Toolbars.razor), served at `/components/toolbars` demonstrates the three appearances at Small, Medium and Large, plus Overflow, dropdown, disabled, toggled, vertical and Persian RTL contexts.

## Accessibility and responsive behavior

Toolbar owns the keyboard sequence: one Tab entry stop; horizontal Left/Right in visual order (reversed in RTL); vertical Up/Down; Home/End; native Enter/Space; and normal Tab/Shift+Tab exit. ToolbarButton does not intercept keys. When focus is in Overflow or a dropdown, MenuList/Popover retain their focus and keyboard ownership. Overflow alone relocates commands as available width changes.

Light/Dark, focus-visible, forced-colors and reduced-motion behavior are inherited from shared Button/theme styles. RTL and Persian labels follow the existing Toolbar/Button direction contracts.

## Source and evidence

- Source: `src/Bluent.UI/Components/ToolbarComponent/ToolbarButton.cs`.
- Tests: `tests/RegexSampleGeneratorTest/ToolbarRenderSemanticsTests.cs`.
- Demo: `src/Bluent.UI.Demo.Pages/Pages/Components/Toolbars.razor`.
- [Design/API contract](../design/TOOLBAR-BUTTON-DESIGN-AND-API-CONTRACT.md) · [API/asset inventory](../design/TOOLBAR-BUTTON-API-ASSET-INVENTORY.md) · [migration M92](../design/MIGRATION-IMPACT-LEDGER.md).
- [Issue #522 evidence](../quality/evidence/issue-522/README.md).

This v3 task does not change released 2.x packages or behavior. AX inspection is not spoken assistive-technology acceptance, native Windows Contrast Themes testing or WCAG certification.
