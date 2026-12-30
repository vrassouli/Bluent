# ActionCardGroup — Fluent 2 design and API contract (#525)

> **Integrated into `bluent-v3` via PR #691 · delegated AI design review complete.** The Penpot page 116 boards remain editable engineering artifacts; no independent human designer sign-off or pixel-diff certification is claimed.

## Provenance

- Issue: [#525](https://github.com/vrassouli/Bluent/issues/525)
- Family baseline: [#453 ActionCard](https://github.com/vrassouli/Bluent/issues/453)
- Owned Penpot file: **Bluent v3 Design System**, ID `b64f6665-c9ab-80b5-8008-c4ac99d9d000`.
- Page: **116 · ActionCardGroup Fluent layout & responsive contract · #525**, ID `a65f3fc3-f6d0-80b7-8009-1c5284484624`.
- Editable boards:
  - **Public contract & anatomy** — `a65f3fc3-f6d0-80b7-8009-1c528481a768`.
  - **Responsive, density & Persian RTL** — `a65f3fc3-f6d0-80b7-8009-1c52f554c10a`.
  - **States, accessibility & acceptance matrix** — `a65f3fc3-f6d0-80b7-8009-1c5312525638`.
- Fluent reference: [Microsoft Fluent 2 Card usage](https://fluent2.microsoft.design/components/web/react/core/card/usage/).

## Design intent

ActionCardGroup composes related ActionCards into a single semantic and visual group. The shared outer boundary and separators express relatedness; each card remains an independent action, navigation or disclosure surface. The wrapper is never a whole-group click target.

The group remains a vertical seamless stack. This is the source-backed current behavior and the chosen v3 standalone contract. No Orientation or Gap API is proposed: neither is necessary for the current independent-component task, and introducing a new layout API would broaden the scope beyond the existing component.

## API and ownership

- Direct parameter: `ChildContent : RenderFragment?`, default `null`.
- Inherited: Id, Class, Style, AdditionalAttributes, Tooltip and its content/placement/appearance/arrow members.
- Root: `div[role="group"]`; `role` is component-owned. Caller `aria-label`, `aria-labelledby`, `dir`, `lang` and supported data attributes pass through.
- The group creates no Tab stop and owns no selection, roving focus, arrow-key navigation, toolbar/listbox/radio/menu semantics or focus trap.
- ActionCard owns its native button/link/disclosure, disabled state, callback, Tooltip behavior and expanded panel lifecycle.
- Child DOM and keyboard order are the same. HeaderAction stays an independent sibling; interactive controls are not nested inside active primary controls.

## Visual and responsive rules

- Group surface, radius, outer stroke, foreground and elevation use existing semantic design tokens.
- Child cards visually join the group: no independent child radius/shadow, separator between adjacent items.
- ActionCard retains its single supported content size and its existing <=480px header wrapping; this is responsive reflow, not a group density variant.
- RTL uses writing direction and logical alignment without reversing DOM/Tab order.
- Light and dark themes use semantic surface/foreground/stroke tokens.
- Forced-colors relies on platform Canvas/CanvasText/Highlight/Control system colors.
- Reduced motion follows child-owned control transitions; the group adds no independent animation.
- `overflow: clip` is a known verification target: child focus rings at all group edges must remain visible in real browser captures.

## Interaction and focus matrix

| Scenario | Required behavior |
|---|---|
| Group wrapper | role=group, named by caller ARIA, not tabbable by default |
| Child primary action | Native button; Enter/Space activation remains browser-owned |
| Child navigation | Native anchor; browser link behavior remains intact |
| Action plus disclosure | Distinct sibling controls; no nested interactive content |
| HeaderAction | Separate control region, not nested inside primary control |
| Disabled child | Child-owned unavailable semantics; group does not synthesize disabled state |
| Empty / single / multiple | Wrapper remains valid with any number of children |
| Keyboard | Normal DOM Tab order; no group-level arrow-key/roving-focus model |
| RTL / narrow | Child wraps; DOM and Tab order unchanged; no horizontal overflow |
| Focus visible | All child focus outlines remain visible, including first/last group items |

## Acceptance mapping

The editable board set maps to implementation and issue checks:

1. API/anatomy board ↔ exact public surface, wrapper role, child structure and outer visual boundary.
2. Responsive/RTL board ↔ desktop, constrained-width and Persian RTL showcase/runtime captures.
3. States/accessibility board ↔ light/dark/forced-colors/reduced-motion, caller ARIA, keyboard sequence and acceptance checklist.

The component record, independent showcase, renderer tests, runtime probe, migration ledger and task Skill form the corresponding source/runtime proof. A Penpot design or family-level #453 result alone is not acceptance.
