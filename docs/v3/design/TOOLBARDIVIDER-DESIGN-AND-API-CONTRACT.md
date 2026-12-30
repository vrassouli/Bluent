# ToolbarDivider — design and API contract (#529)

> **Owned Bluent v3 Design System Penpot artifact · engineering proposal · AI-reviewed against source.** This is not an independent human designer signature or pixel-diff certification. The v3 component remains unreleased.

## Design provenance

- File: `Bluent v3 Design System`
- File ID: `b64f6665-c9ab-80b5-8008-c4ac99d9d000`
- Page 121: `82f1b79f-7e4f-80f1-8009-1d990132c438` — `ToolbarDivider anatomy, semantics & ownership · #529`
- Board 01 — anatomy and composition: `82f1b79f-7e4f-80f1-8009-1d9901610f60`
- Board 02 — public API and semantic mapping: `82f1b79f-7e4f-80f1-8009-1d9903154d13`
- Board 03 — ownership and environment matrix: `82f1b79f-7e4f-80f1-8009-1d990575ab7b`

All three boards are editable and were exported for visual review. Their `ENGINEERING PROPOSAL` labels intentionally remain; no human sign-off or pixel-diff certification is claimed.

## Problem and intended outcome

The original source rendered the semantic primary separator and delegated overflow to `MenuDivider`, but it did not forward inherited `Id`, `Class`, `Style` or safe unmatched attributes to the actual element. This prevented the public inherited component surface from behaving consistently with neighboring Bluent components and made primary/overflow attribute ownership implicit.

The implementation must keep the existing direct CLR surface empty while making inherited attributes predictable and preserving distinct semantics for the two render contexts.

## Source-backed API decision

- Public type: `Bluent.UI.Components.ToolbarDivider`.
- Base: `OverflowItemComponentBase` → `BluentUiComponentBase`.
- Direct component parameters: none.
- Orientation: cascading `Overflow.Orientation`; defaults to `Orientation.Horizontal` on the parent.
- Render mode: cascading `OverflowRenderContext`.
- Do not add direct Orientation/Size/Label/Disabled/OnClick/keyboard APIs, tokens, services or JavaScript.

## Semantic and attribute decision

### Primary row

- Render a `div.toolbar-divider` with the current Toolbar orientation class.
- Always emit `role="separator"`.
- For a horizontal Toolbar emit `aria-orientation="vertical"`; for a vertical Toolbar emit `aria-orientation="horizontal"`.
- Forward the inherited `Id`, `Class`, `Style`, and safe `AdditionalAttributes`.
- Keep `role`, `aria-orientation`, `aria-hidden`, `tabindex`, `contenteditable`, `accesskey`, and `on*` component-owned/filtered.
- Do not add a focus stop or key handler. Do not let the divider participate as an actionable Toolbar command.

### Overflow menu

- Render the existing `MenuDivider` component, not a second separator implementation.
- Preserve `MenuDivider`'s decorative `aria-hidden="true"` and non-focusable behavior; do not emit `role="separator"` or `aria-orientation` for the menu representation.
- Forward `Class`, `Style` and safe unmatched metadata. Do not forward the consumer's `Id`: the primary Toolbar node owns that identity while both representations may be present.
- Let `MenuList` retain menu traversal and `Popover` retain dismissal/position/focus restoration.

### Tooltip boundary

Tooltip-family parameters remain inherited for source/API compatibility. The shared base registers them against the primary `Id`; the overflow adapter does not introduce an interactive tooltip target or an accessible name for the decorative MenuDivider. A tooltip is not a replacement for the Toolbar's accessible name or a meaningful named menu group.

## Fluent 2 / Bluent composition principles

The divider is a low-emphasis structural boundary, not a command. It follows the parent Toolbar's orientation and neutral surface; it does not create a new interaction pattern, state model, or theme token. Logical inline/block geometry keeps the border flow-safe in RTL. The menu representation intentionally differs because the menu's decorative divider is hidden from the accessibility tree, while the primary toolbar separator conveys a semantic separation.

## Visual and environment matrix

- Horizontal Toolbar, LTR and Persian RTL.
- Vertical Toolbar, LTR and Persian RTL.
- Narrow widths that move items to Overflow; the separator follows the same primary/menu rendering context as sibling items.
- Light and Dark theme token resolution.
- Browser-emulated `forced-colors: active` with system `CanvasText` divider borders.
- Keyboard focus order: divider is not a stop; Toolbar keeps its existing single roving Tab stop.
- Menu traversal: only MenuList's real menu items participate; MenuDivider is decorative.
- Reduced motion: the divider defines no animation or transition.

## Ownership boundaries

| Concern | Owner |
|---|---|
| Toolbar role/orientation and roving focus | `Toolbar` |
| Measurement and overflow relocation | `Overflow` |
| Overflow surface positioning, dismissal and focus restoration | `Popover` |
| Menu semantics and keyboard traversal | `MenuList` |
| Decorative menu separator | `MenuDivider` |
| Primary separator semantics and orientation mapping | `ToolbarDivider` |

## Review record

Delegated AI source/design review confirms the three Penpot boards reflect the current source API, the primary perpendicular separator orientation, and the MenuDivider overflow boundary. The first implementation pass added inherited attribute forwarding, protected structural attributes, prevented the primary consumer ID from appearing on the menu separator, and added forced-colors CSS. Focused test and browser results are retained in `docs/v3/quality/evidence/issue-529/README.md` and `AI-REVIEW.md`.
