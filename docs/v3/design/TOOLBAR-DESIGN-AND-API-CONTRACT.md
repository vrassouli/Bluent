# Toolbar — Fluent 2 design and API contract (#473)

> Implementation and delegated AI design review complete. All three owned Figma boards are marked AI REVIEWED · DESIGN ACCEPTED (DELEGATED). This is not a human designer signature or pixel-diff acceptance.

## Design provenance

- Owned working file: [Bluent v3 — Fluent 2 Design System](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc).
- Figma fallback was used because the correct Bluent v3 Penpot workspace was not connected.
- Page: 00 · Foundation research (#417), ID 0:1.
- [Anatomy/API](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc?node-id=449-260), node 449:260.
- [States/responsive](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc?node-id=449-301), node 449:301.
- [Keyboard/accessibility](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc?node-id=449-378), node 449:378.
- Saved version: 2432012110779459078.
- Microsoft Fluent 2 Community file remains read-only reference and was not edited.

## Source and Fluent mapping

| Concern | Owner | Decision |
|---|---|---|
| Named host, orientation, toolbar role | Toolbar | One role=toolbar root, aria-orientation derived from inherited Orientation. |
| Primary command | ToolbarButton → Button | Reuse native button/link semantics and existing Default/Primary/Subtle appearances. |
| Icon-only primary name | ToolbarButton | Use MenuLabel as aria-label only when Text is empty and caller supplied neither aria-label nor aria-labelledby. |
| Responsive relocation | inherited Overflow | Keep existing trailing-item measurement and overflowing state; no second observer. |
| More commands popup | Popover + MenuList | Popover owns position/dismiss/focus restore; MenuList owns menu traversal. |
| Overflowed command | ToolbarButton → MenuItem | Preserve MenuLabel ?? Text and existing state/callback/link forwarding. |
| Divider | ToolbarDivider → MenuDivider in menu | Primary separator receives role and axis-correct aria-orientation. |

## State model

Horizontal/vertical orientation; full-fit/constrained responsive layout; Default/Primary/Subtle Button appearance; native rest/hover/pressed/focus-visible/disabled/toggled states; Light/Dark themes; LTR/RTL; existing Overflow adaptive behavior. Toolbar does not define Size, Density, Shape, Loading, ReadOnly, Selected or Disabled APIs. ToolbarDivider is structural and non-interactive.

Use existing global/theme roles only. No new color, typography, spacing, focus or z-index token, icon asset, font, package or JS global is required.

## Keyboard and accessibility

- One Tab stop enters Toolbar. Roving tabindex is scoped to the Toolbar root.
- Horizontal Left/Right follows visual order; invert direction in RTL. Vertical uses Up/Down.
- Home/End moves to first/last visible enabled command; movement wraps.
- Enter/Space use native activation. Tab/Shift+Tab leave normally.
- Ignore key events originating inside nested Popover/MenuList content.
- Exclude disabled and overflowing primary commands. If the focused command moves into Overflow while focus remains within the Toolbar, repair focus to a visible command or the More commands trigger. If focus is already inside a detached Popover/MenuList surface, update the Toolbar roving Tab stop without stealing active focus from the popup owner.
- Consumer must name each toolbar and every icon-only action.
- Do not replace native OS/AT testing with AX snapshots or browser-emulated forced colors.

## References

- Fluent 2 Toolbar: https://fluent2.microsoft.design/components/web/react/core/toolbar/usage
- Fluent UI Web Components Toolbar: https://learn.microsoft.com/en-us/fluent-ui/web-components/components/toolbar
- WAI-ARIA APG Toolbar: https://www.w3.org/WAI/ARIA/apg/patterns/toolbar/
- APG example: https://www.w3.org/WAI/ARIA/apg/patterns/toolbar/examples/toolbar/
