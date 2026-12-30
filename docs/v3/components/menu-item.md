# MenuItem — Bluent v3 implementation reference (#517)

> **Merged into `bluent-v3` by PR #612 on 2026-12-09 · unreleased.** This reference documents the merged v3 MenuItem contract. It does not replace the released 2.x consumer reference or imply a stable NuGet release.

## Purpose and composition

`MenuItem` is one command entry inside a `MenuList`. It is either a leaf command, an enabled native link, or a submenu trigger. The root [Menu](menu.md) owns the trigger and root surface. [MenuList](menu-list.md) owns list naming, direct-child sequence and sibling navigation. MenuItem owns item state and activation; the shared Popover owns the detached submenu surface, dismissal and focus mechanics.

## Public API

Package: `Bluent.UI` · Namespace: `Bluent.UI.Components`.

| Parameter | Type | Default / behavior |
|---|---|---|
| `Title` | `string` | Required visible title and default accessible name |
| `OnClick` | `EventCallback` | Optional leaf activation callback |
| `ChildContent` | `RenderFragment?` | Null selects leaf/link; non-null selects submenu |
| `Icon` | `IconDefinition?` | Optional decorative icon |
| `Checked` | `bool` | Visual checkmark only |
| `Data` | `object?` | Metadata passthrough; retained for TabList overflow |
| `Href` | `string?` | Non-empty value selects native anchor mode |

Inherited members include `Id`, `Class`, `Style`, `AdditionalAttributes`, `Tooltip`, `TooltipContent`, `TooltipPlacement`, `TooltipAppearance` and `DisplayTooltipArrow`.

There is no direct `Disabled`, `CheckedChanged`, `SelectionMode`, `Checkable`, `SubmenuPlacement` or keyboard callback parameter. Disabled is expressed using the Boolean HTML attribute captured in `AdditionalAttributes`:

```razor
<MenuItem Title="Unavailable command" disabled />
```

## Leaf commands and links

A leaf is rendered as `role="menuitem"` with `tabindex="-1"`; its visible `Title` supplies the default name. An enabled item with non-empty `Href` remains a native anchor, so browser navigation is not replaced by a scripted click. The optional `OnClick` callback is invoked once and does not cancel native navigation when both are supplied.

Before a leaf callback is invoked, its owning Popover is closed and the close render is flushed. This allows the consumer callback to rerender or remove menu content without racing the close interop.

## Disabled behavior

Both disabled leaf items and disabled submenu triggers expose `aria-disabled="true"`. A disabled link is not rendered as an active anchor and has no `href`; the fallback `div` does not receive a native `disabled` attribute. Disabled items reject pointer, Enter, Space and submenu-open activation. Disabled submenu triggers cannot open from hover.

Disabled items remain in the MenuList Arrow/typeahead sequence and can receive programmatic focus, but they never activate. This is the accepted APG-aligned v3 behavior; it is not retroactively applied to released 2.x packages.

MenuItem owns the hard activation guard. MenuList owns sibling traversal. Popover's existing dispatcher is the sole keyboard owner; MenuItem does not add a competing `onkeydown` listener.

## Submenus

A submenu trigger remains one `role="menuitem"` in its parent list and exposes `aria-haspopup="menu"`, truthful `aria-expanded` and `aria-controls` for its Popover surface. The shared Popover opens/positions the detached child surface, manages the stack and dismissal, moves focus into the child MenuList and restores focus to the owning trigger on Escape. Horizontal submenu keys follow computed direction in RTL.

The child content uses the existing `MenuList` composition; the detached Popover surface is not a second menu role. MenuItem does not own another portal, document event listener or focus registry.

## Checked, Data and consumer attributes

`Checked` remains a visual checkmark marker on a regular `menuitem`. It does not imply `menuitemcheckbox`, `menuitemradio`, `aria-checked`, a toggle callback or a selection model. `Data` remains available for consumer metadata such as TabList overflow-generated MenuItems; MenuItem does not interpret it internally.

MenuItem owns structural identity, role, tabindex, disabled ARIA, submenu disclosure state and its activation/keyboard event boundary. Conflicting unmatched attributes cannot replace those semantics or inject duplicate click/keyboard handlers. Safe attributes such as `aria-label`, `data-*`, `target` and `rel` are retained. Use the `Href` parameter rather than an unmatched `href` attribute.

## Interactive example

The [Menu showcase](../../../src/Bluent.UI.Demo.Pages/Pages/Components/Menus.razor) demonstrates enabled/disabled leaf commands, a checked-looking visual marker, a native link, an unavailable submenu and an enabled nested submenu. Use the `menulist-showcase-*` test IDs for browser assertions.

## Ownership and migration

- [Menu #461](https://github.com/vrassouli/Bluent/issues/461) owns root trigger/surface lifecycle.
- [MenuList #462](https://github.com/vrassouli/Bluent/issues/462) owns list navigation and typeahead.
- **MenuItem #517** owns item semantics, activation guard, link behavior and submenu trigger state/handoff.
- Shared Popover owns portal, placement, stack, dismissal and reusable focus lifecycle.

Migration impact is recorded in [M51](../design/MIGRATION-IMPACT-LEDGER.md). The direct MenuItem public parameter surface is unchanged. The intentional v3 behavior is that disabled entries remain traversable but cannot activate; disabled submenu triggers now expose `aria-disabled` and cannot open by pointer or keyboard. Existing 2.x docs remain authoritative for released consumers.

## Design and verification

The accepted editable design is in the owned **Bluent v3 Design System** Penpot file, Page 81; board IDs and decision provenance are listed in the [design/API contract](../design/MENUITEM-DESIGN-AND-API-CONTRACT.md). Design acceptance is delegated task review, not independent human sign-off or pixel-diff certification.

Focused HtmlRenderer tests cover disabled leaf/submenu semantics, enabled native links, safe attribute forwarding, visual-only Checked, Data passthrough, callback guards and unchanged public parameters. PR #612 merged from exact head `c21089ad44355f5ff191f5f4824a6ae86fb058dc`; exact-head CI passed 13/13 workflows and the four-cell Chrome/Edge × WASM/production InteractiveServer probe passed 108/108. Native Windows Contrast, spoken AT, pixel-diff and independent third-party designer sign-off are not claimed. Current and retained evidence are tracked in the [#517 evidence ledger](../quality/evidence/issue-517/README.md).