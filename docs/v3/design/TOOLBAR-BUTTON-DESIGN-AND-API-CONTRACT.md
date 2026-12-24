# ToolbarButton — design and API contract (#522)

> **Integrated into `bluent-v3` via PR #686 · delegated AI design review complete · unreleased.** Penpot boards remain editable engineering artifacts; no independent human designer sign-off or pixel-diff certification is claimed.

## Design provenance

Owned Penpot file **Bluent v3 Design System**, file `b64f6665-c9ab-80b5-8008-c4ac99d9d000`, Page 112 (`9496bca2-43d8-8054-8008-1b00c81f6618`).

- Anatomy, composition and public API: `9496bca2-43d8-8054-8008-1b00f0a67ba6`.
- Appearance × Size × State matrix: `9496bca2-43d8-8054-8008-1b0113eaf2e3`.
- Semantics, keyboard, RTL, responsive and themes: `9496bca2-43d8-8054-8008-1b0118619371`.

[Open the editable Penpot page](https://design.penpot.app/#/view/b64f6665-c9ab-80b5-8008-c4ac99d9d000?page-id=9496bca2-43d8-8054-8008-1b00c81f6618).

The three boards were exported and visually inspected. This is delegated AI review/acceptance, not a human designer signature or pixel-diff certification.

## Composition and ownership

ToolbarButton is a command adapter inside Toolbar #473. Its primary output is shared Button; responsive Overflow output is shared MenuItem.

| Owner | Responsibility |
|---|---|
| Toolbar #473 | Root toolbar semantics, orientation, roving focus, keyboard navigation and RTL arrow direction. |
| Button #428 | Native primary button/link, per-button size, appearance, disabled state, focus-visible, tooltip and pressed state. |
| Overflow #472 | Responsive measurement, relocation and observer lifecycle. |
| Popover / MenuList | Popup lifecycle, positioning/dismissal/focus restoration and menu traversal. |
| MenuItem #517 | Overflow menu-item semantics, activation guard and visual-only checked marker. |
| ToolbarButton #522 | Per-command public API and forwarding between these existing representations. |

## API decision

Preserve every existing direct ToolbarButton parameter and `ToolbarButtonAppearance` member. Add exactly one additive parameter:

```csharp
[Parameter] public ButtonSize Size { get; set; } = ButtonSize.Medium;
```

Forward Size to the primary Button only. Medium matches Button's current default and preserves existing rendering when omitted. Reuse `ButtonSize`; do not add a new enum. Size is per command, not a Toolbar/root-level size or density setting. Overflow MenuItem retains shared menu row sizing.

No direct `Disabled`, `Density`, `Shape`, `Loading`, selection or keyboard parameter is introduced. Disabled continues through inherited `AdditionalAttributes["disabled"]`. The existing appearances remain `Default`, `Primary`, `Subtle` and map by name to ButtonAppearance.

## Primary Button dimensions

The dimensions follow the shared Button size metrics and default theme tokens, then are implemented by small/large modifiers in the existing `src/Bluent.UI/Styles/Components/_toolbar-button.scss` stylesheet:

| Size | Computed height | Text | Icon |
|---|---:|---:|---:|
| Small | 24 px | 12 px | 16 px |
| Medium | 32 px | 14 px | 20 px |
| Large | 40 px | 16 px | 22 px |

The existing stylesheet now applies `small`/`large` typography, padding and icon dimensions directly to the ToolbarButton surface so the parent Toolbar's alignment wrapper does not flatten the control to Medium height. No new stylesheet, CSS family, global token or asset is introduced by #522; Medium retains its existing base styling.

## State and semantics

- Primary Button owns native button/link semantics, disabled behavior and `aria-pressed` while `Toggled` has a value. Null means ordinary Button behavior; callback remains `ToggledChanged`.
- Overflow continues to render `MenuItem` with `role=menuitem`. `Toggled` maps only to #517's visual `Checked` marker. Do not add `aria-checked`, `menuitemcheckbox`, a toggle callback or menu selection model.
- `MenuLabel` remains the Overflow title and supplies the icon-only primary accessible name only if caller `aria-label`/`aria-labelledby` is absent.
- Href remains native link mode in Button and is forwarded to MenuItem; Tooltip and safe attributes remain inherited/forwarded.

## Keyboard, focus, overflow and direction

Toolbar owns one Tab stop, horizontal Left/Right in visual order (reverse in RTL), vertical Up/Down, Home/End, wrap, native Enter/Space and normal Tab/Shift+Tab exit. Disabled and overflow-hidden commands are excluded from the parent's roving sequence. ToolbarButton adds no key listener or focus manager. Within detached dropdown/Overflow menus, Popover/MenuList retain focus and keyboard ownership.

Overflow is the sole owner of responsive relocation/measurement. Popover owns surface placement/dismissal/focus restoration. MenuList owns menu navigation/typeahead. No new portal, observer, focus registry, JS or component-local keyboard dispatcher is permitted in #522.

## Themes, forced colors and motion

Reuse Button and existing theme CSS for Light/Dark, hover, pressed, disabled, focus-visible and forced-colors behavior. Persian/RTL continues through existing Toolbar/Button direction behavior. Reduced motion uses shared tokens. No global token, localization provider, icon/font asset, package, JS module or service registration is added.

## Verification gates

- Reflection test asserts the previous direct parameter surface plus additive `Size : ButtonSize`; Toolbar and ToolbarDivider still declare no direct parameters.
- HtmlRenderer tests cover Small/Medium/Large, default Medium, appearance mapping, disabled forwarding, pressed ARIA and icon-only accessible naming.
- Existing Toolbar, Overflow, Popover, MenuList and MenuItem regression suites stay green; check Overflow still follows #517 visual-only Checked semantics.
- Existing `/components/toolbars` showcase covers all 3 appearances × all 3 sizes plus responsive overflow, dropdown, disabled/toggled, vertical and Persian RTL.
- Run UI/Demo Release builds, focused and full solution tests, docs/Skill/Markdown/public inventory checks and real Chrome/Edge × WebAssembly/production InteractiveServer probes through the parent owners.
- Record exact commit and retained browser reports/screenshots. Do not claim human designer sign-off, spoken AT acceptance, native Contrast Themes, pixel-diff or WCAG certification unless directly verified.

## Related contracts

[Toolbar #473](TOOLBAR-DESIGN-AND-API-CONTRACT.md) · [Overflow #472](OVERFLOW-DESIGN-AND-API-CONTRACT.md) · [MenuItem #517](MENUITEM-DESIGN-AND-API-CONTRACT.md) · [Menu family ownership](MENU-FAMILY-INTEGRATION-CONTRACT.md).
