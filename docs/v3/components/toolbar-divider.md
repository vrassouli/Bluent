# ToolbarDivider — v3 component reference (#529)

> **Unreleased v3 development reference.** This page documents the isolated `bluent-v3` implementation. Released 2.x consumers must continue using the existing 2.x documentation and package behavior.

## Purpose and ownership

`ToolbarDivider` separates adjacent commands in a `Toolbar`. In the primary toolbar row it is a semantic separator whose orientation is perpendicular to the Toolbar's item flow. When the shared `Overflow` composition renders the item in the overflow menu, `ToolbarDivider` delegates to `MenuDivider`, which is decorative and hidden from the menu accessibility tree.

The divider is not a command, focus stop, named group, menu item, or keyboard-navigation owner. `Toolbar` owns toolbar orientation and roving focus; `Overflow` owns measurement and relocation; `Popover` owns popup positioning, dismissal and focus restoration; `MenuList` owns menu navigation. Use `MenuItemGroup` when a meaningful named menu group is required.

## Package and source

- Package: `Bluent.UI`
- Namespace: `Bluent.UI.Components`
- Source: `src/Bluent.UI/Components/ToolbarComponent/ToolbarDivider.cs`
- Styles: `src/Bluent.UI/Styles/Components/_toolbar-divider.scss`
- Parent: `Toolbar` / `OverflowItemComponentBase`
- Demo: `/components/toolbars`
- Focused tests: `tests/RegexSampleGeneratorTest/ToolbarDividerRenderSemanticsTests.cs`

## Public API

`ToolbarDivider` declares **no component-specific public parameters**. In particular, there is no direct `Orientation`, `Size`, `Label`, `Disabled`, click callback or keyboard parameter. Orientation comes from the existing cascading `Overflow.Orientation` (default `Horizontal`); primary-versus-overflow rendering comes from `OverflowRenderContext`.

Inherited Bluent parameters remain available:

| Member | Contract |
|---|---|
| `Id` | Primary toolbar separator identity; consumer `id` is not duplicated into the overflow representation. |
| `Class` | Merged with `toolbar-divider` for the primary representation and `menu-divider` in the overflow representation. |
| `Style` | Consumer inline style on the corresponding rendered element. |
| `AdditionalAttributes` | Safe metadata/ARIA/data attributes pass through. Structural and interactive attributes are filtered so the component retains its semantics. |
| `Tooltip`, `TooltipContent`, `TooltipPlacement`, `TooltipAppearance`, `DisplayTooltipArrow` | Inherited tooltip registration is associated with the primary toolbar identity only. A tooltip is not a separator's accessible name or a substitute for a named command/group. |

## Rendered representations

### Primary toolbar row

The component renders one `div.toolbar-divider` with the orientation class matching the containing Toolbar and component-owned semantics:

| Toolbar orientation | CSS class | Separator `aria-orientation` |
|---|---|---|
| `Horizontal` | `horizontal` | `vertical` |
| `Vertical` | `vertical` | `horizontal` |

The primary separator always owns `role="separator"` and the perpendicular `aria-orientation`. Consumer unmatched attributes cannot override `role`, `aria-orientation`, `aria-hidden`, `tabindex`, `contenteditable`, `accesskey`, or `on*` event attributes. `Id`, `Class`, `Style` and safe metadata remain supported.

The separator is not assigned a `tabindex` and introduces no keyboard handler. The enclosing Toolbar's existing composite-widget keyboard model skips the divider as a command.

### Overflow menu

In the overflow rendering context, the component creates a `MenuDivider`. This uses the menu divider's visual-only `aria-hidden="true"` contract; it does not emit the primary Toolbar `role="separator"` or `aria-orientation`, and it is not a menu item or keyboard stop. Safe `Class`, `Style` and metadata are forwarded. The consumer's primary `Id` is intentionally not reused because the primary and overflow representations can coexist in the DOM.

`MenuList` remains the owner of menu-item traversal. `MenuItemGroup` is the correct primitive for meaningful labelled sections.

## Styling, themes, RTL and motion

The existing stylesheet uses Fluent semantic tokens: `colorNeutralForeground2`, `colorNeutralStroke2` and `strokeWidthThin`. It uses logical inline/block sizing and borders, so separator geometry follows the Toolbar's layout and supports RTL without left/right-specific rules. Light and Dark colors resolve through the active theme tokens.

In `forced-colors: active`, the separator's pseudo-element borders use the system `CanvasText` color. The divider has no animated state or transition; there is no divider-owned reduced-motion branch. Responsive reflow remains owned by `Overflow`; the divider is rendered in the active primary or overflow context without measuring itself.

## Composition

```razor
<Toolbar aria-label="Document actions">
    <ToolbarButton Text="Open" OnClick="@OpenDocument" />
    <ToolbarDivider />
    <ToolbarButton Text="Save" OnClick="@SaveDocument" />
</Toolbar>
```

For a vertical Toolbar, set the existing parent `Orientation="Orientation.Vertical"`; do not pass orientation to `ToolbarDivider`.

## Verification and compatibility

- `ToolbarDividerRenderSemanticsTests` verifies inherited attribute forwarding, the perpendicular horizontal/vertical separator orientation, structural/interactive attribute filtering and decorative overflow mapping without reusing the primary ID.
- `ToolbarRenderSemanticsTests` retains parent Toolbar keyboard/role/orientation regression coverage.
- The `/components/toolbars` showcase demonstrates the divider in horizontal, vertical and RTL toolbar compositions plus inherited attributes.
- Design/API decisions are recorded in [the ToolbarDivider design contract](../design/TOOLBARDIVIDER-DESIGN-AND-API-CONTRACT.md) and [API/asset inventory](../design/TOOLBARDIVIDER-API-ASSET-INVENTORY.md). Migration M102 is additive documentation/demo/test coverage plus safe inherited-attribute forwarding; there is no new direct public CLR API.
- See [Issue #529 evidence](../quality/evidence/issue-529/README.md) for the verified build/browser matrix and explicit evidence boundaries.

Existing 2.x source, documentation, assets and packages remain unchanged. This page is not a stable v3 release guarantee.
