# Toolbar — v3 component reference (#473)

> Implementation and delegated AI technical/design review complete; exact-head hosted CI pending; unreleased. The existing 2.x Toolbar reference remains authoritative for released packages.

## Purpose

Toolbar groups related commands into a named horizontal or vertical action surface. It inherits the shared abstract Overflow composition; it does not own responsive measurement or a second popup/menu implementation. Button owns primary command behavior, Popover owns disclosure/position/dismiss/focus restoration, and MenuList owns menu navigation.

## Usage

~~~razor
@using Bluent.UI.Components
@using Bluent.UI.Extensions

<Toolbar aria-label="Document actions">
    <ToolbarButton Text="Open" Icon="@FluentIcons.FolderOpen"
                   Appearance="ToolbarButtonAppearance.Primary" OnClick="@OpenDocument" />
    <ToolbarButton Text="Save" Icon="@FluentIcons.Save" OnClick="@SaveDocument" />
    <ToolbarDivider />
    <ToolbarButton MenuLabel="Undo" Icon="@FluentIcons.ArrowUndo"
                   Tooltip="Undo" OnClick="@Undo" />
</Toolbar>
~~~

Name the Toolbar with aria-label or aria-labelledby. A tooltip is not a replacement for the toolbar or icon-only action name.

## Public source contract

### Toolbar

Toolbar inherits the public abstract Overflow and declares no direct public parameters. Its inherited ChildContent : RenderFragment? is the ordered item composition, and Orientation : Orientation defaults to Horizontal. The host exposes role="toolbar" and aria-orientation="horizontal" or "vertical". Common Id, Class, Style, AdditionalAttributes and Tooltip members remain inherited.

### ToolbarButton

The direct parameters are source-defined as follows:

| Parameter | Type | Contract |
|---|---|---|
| Text | string | Visible primary label. |
| MenuLabel | string? | Overflow MenuItem title; primary icon-only accessible-name fallback when Text is blank and caller ARIA name is absent. |
| Icon | IconDefinition? | Optional Bluent icon. |
| TextClass | string | Additional text styling class. |
| OnClick | EventCallback | Command callback. |
| Href | string? | Native link destination. |
| Dropdown | RenderFragment? | Nested dropdown content. |
| ShowDropdownIndicator | bool | Existing dropdown indicator. |
| Toggled | bool? | Existing nullable toggle state. |
| ToggledChanged | EventCallback<bool> | Receives next toggle state. |
| DropdownPlacement | Placement | Defaults to Bottom. |
| Appearance | ToolbarButtonAppearance | Defaults to Default; values Default, Primary, Subtle. |
| Size | ButtonSize | Defaults to Medium; Small, Medium, Large; applies per command to the primary Button only. |

The primary representation delegates to Button; the Overflow representation delegates to MenuItem and retains MenuLabel ?? Text plus existing icon/link/callback/dropdown/checked forwarding. `Size` is an additive per-command setting for the primary Button; the Overflow menu row keeps its shared MenuItem sizing. No Toolbar-root Size/Density, Loading, direct Disabled, selection or keyboard parameter is added. See [ToolbarButton #522](toolbar-button.md).

### ToolbarDivider

ToolbarDivider declares no direct parameters. The primary representation uses role="separator"; horizontal toolbars have aria-orientation="vertical", vertical toolbars have aria-orientation="horizontal". The menu representation remains MenuDivider.

## Keyboard and focus

The toolbar has one sequential Tab stop. Horizontal Left/Right moves in visual order (reverse direction in RTL); vertical Up/Down moves between commands. Home/End reach the first/last visible enabled command; movement wraps. Disabled and overflow-hidden primary commands are excluded. Enter/Space remain native activation; Tab/Shift+Tab leave normally.

When focus is inside a Dropdown or Overflow MenuList, the Toolbar handler does not intercept its keys. MenuList owns menu traversal; Popover owns close/dismiss/focus restoration. A Toolbar-root-scoped observer synchronizes the roving Tab stop when the existing overflowing class or native control state changes; it does not duplicate Overflow observers. If that mutation hides the previously focused command while focus is already inside a detached Popover/MenuList surface, Toolbar updates its next sequential Tab stop without moving active focus out of the popup; Popover/MenuList retain focus ownership.

## Styling, themes, RTL and hosting

Use existing Button/theme tokens and logical CSS; no global theme token, font, icon asset, package or DI registration is added. Static rendering can display initial markup, but DOM-measured Overflow and arrow-key navigation require interactivity.

## Demo and evidence

- Showcase route: /components/toolbars.
- Demo: src/Bluent.UI.Demo.Pages/Pages/Components/Toolbars.razor.
- Renderer coverage: tests/RegexSampleGeneratorTest/ToolbarRenderSemanticsTests.cs.
- Design/API contract: ../design/TOOLBAR-DESIGN-AND-API-CONTRACT.md.
- Public API inventory: ../design/TOOLBAR-API-ASSET-INVENTORY.md.
- Evidence: ../quality/evidence/issue-473/README.md.

Renderer/browser AX/emulated forced-colors evidence does not establish native Windows Contrast Themes, spoken Narrator/NVDA/VoiceOver output or WCAG certification.
