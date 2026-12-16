# CardFooter — design and API contract (#514)

## Decision summary

CardFooter is a presentational composition slot at the end of the Card. Preserve the existing one-parameter ChildContent: RenderFragment? contract and current .card-footer wrapper. The footer lays out caller-owned content; it does not become an independently interactive component or a second Card surface.

## Owned design source

- Penpot file: **Bluent v3 Design System**, ID b64f6665-c9ab-80b5-8008-c4ac99d9d000.
- Page 111: **111 · CardFooter anatomy, actions & responsive · #514**, ID 9496bca2-43d8-8054-8009-1ac3b680f0ee.
- Editable board — anatomy and public API: 9496bca2-43d8-8054-8009-1ac3b6aa79d5.
- Editable board — action alignment, spacing and responsive wrapping: 9496bca2-43d8-8054-8009-1ac42fe8f50e.
- Editable board — direction, focus and semantic ownership: 9496bca2-43d8-8054-8009-1ac45d5e6e64.
- Editable board — parent variants, theme and state boundaries: 9496bca2-43d8-8054-8009-1ac4619bb647.

The four boards are editable engineering proposals in the owned v3 file. They do not constitute independent human designer sign-off, approved typography or pixel-diff certification. The source contract takes precedence over any visual artifact when the two disagree.

## Anatomy and source contract

| Element | Source-backed decision |
| --- | --- |
| Root | One div with card-footer class |
| Direct parameter | ChildContent: RenderFragment?, default null |
| Inherited base | Id, Class, Style, AdditionalAttributes, Tooltip properties |
| Child order | Caller fragment order, unchanged |
| Empty content | Empty wrapper; no placeholder or reserved action geometry |
| Own role / tab stop | None |
| Own interaction / state | None |
| Own style surface | No background, border, elevation, padding token or transition |

## Layout decision

Keep the current Card-owned .bui-card > .card-footer rule unchanged: flex row, wrapping, min-inline-size zero, non-shrinking slot and 12px child gap. This deliberately separates the gap between footer children from the parent Card's slot spacing. Do not add a footer-specific density, alignment, direction, breakpoint, orientation or action-priority API.

The LTR and RTL boards show a single caller-provided fragment. Logical direction determines visual inline placement; it must not reverse source order or Tab order. Narrow layouts wrap children using the existing flex rule instead of introducing a horizontal scroll region.

## Interaction and accessibility

- Buttons and Links inside the footer are independently operable only when the parent Card is static/composite (role=group).
- Whole-card action (role=button), selectable Card (role=checkbox) and linked Card (native anchor) are single-surface interaction modes. Do not nest separately interactive descendants in those modes.
- Footer wrapper does not add role, tabindex, aria-checked, keyboard listeners, focus ring, touch handler or focus management.
- The child controls own their accessible names, native keyboard/pointer behavior, disabled/pressed state and focus-visible treatment.
- Card owns the root semantic mode, selected/disabled state, theme and system contrast/motion behavior.
- RTL affects logical layout only. DOM/Tab sequence remains declaration order.

## Fluent 2 relationship

Use the upstream Fluent 2 Card composition guidance as a visual and interaction reference for a distinct action region. Keep Bluent's source-backed ChildContent slot and parent-owned Card variants. Do not copy React-only API members or imply exact pixel identity.

## Implementation parity checklist

- [x] The actual component source and existing parent CSS were reviewed.
- [x] Direct parameter and inherited base surface are represented in the editable design.
- [x] The four Penpot boards cover anatomy, child layout, reflow, RTL/focus order and parent ownership.
- [x] The demo uses native child Buttons and a Persian RTL example.
- [x] Chrome/Edge WebAssembly and production InteractiveServer probes pass 76/76 assertions, with 12 desktop/RTL/320px captures; exact reports are linked in the evidence README.
- [x] Exact-head hosted PR CI passed: 10/10 workflows green on c990f52c96f3465b0485f73eafee47df6ca36aea (run matrix in the AI review record).
- [ ] Native OS Contrast Themes, physical touch hardware, and spoken AT remain separate acceptance activities; do not infer them from browser emulation.
