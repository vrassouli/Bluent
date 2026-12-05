# ActionCard — Bluent v3 design and API contract (#453)

> **AI-reviewed design proposal; not independent human sign-off.** The page and boards are editable artifacts in the owned Bluent v3 Penpot file. Their labels intentionally read AI REVIEWED · V3 PROPOSAL.

## Provenance

- Issue: [#453 — ActionCard](https://github.com/vrassouli/Bluent/issues/453)
- Implementation branch: v3/issue-453-actioncard, based on bluent-v3.
- Owned Penpot file: Bluent v3 Design System, ID b64f6665-c9ab-80b5-8008-c4ac99d9d000.
- Page: 74 · ActionCard anatomy, states & interaction · #453, ID f0396373-e533-80a1-8009-0ccab6d983b8.
- Editable boards:
  - Anatomy & API — f0396373-e533-80a1-8009-0ccab70bb679.
  - States & themes — f0396373-e533-80a1-8009-0ccac3604936.
  - Keyboard, RTL & acceptance — f0396373-e533-80a1-8009-0ccad01d99b9.
- Upstream mapping: [Microsoft Fluent 2 Card usage](https://fluent2.microsoft.design/components/web/react/core/card/usage/). Fluent 2 supports cards containing actions and navigation; this Bluent component is a Blazor-native composition and does not claim a one-to-one React API or pixel identity.

## Design intent

An ActionCard is a compact, titled container that can expose a primary action, navigation, disclosure, or independent header/panel controls. It must not turn the entire card into one clickable region when that region contains other buttons, links or form inputs.

The root is a named div[role=group]. Header composition uses native elements and sibling regions:
- OnClick without Href → native button[type=button].
- A non-empty Href → native a[href]; it takes precedence over OnClick.
- ChildContent without another primary action → the primary header button is also the disclosure control.
- ChildContent with OnClick or Href → a separate disclosure button is a sibling of the primary action/link.
- HeaderAction is outside all primary and disclosure controls.
- Expanded panel content remains outside the header controls.

This structure lets the browser own Enter/Space activation and link navigation. It avoids nested interactive elements and avoids inventing toolbar/listbox/radio semantics for ActionCardGroup.

## Public API decisions

No public parameters are added. Existing direct members remain Title, Description, DescriptionContent, Icon, IconContent, HeaderAction, ChildContent, IsExpanded, IsExpandedChanged, OnClick, Href and DeferredLoading. Shared inherited Id, Class, Style, AdditionalAttributes and Tooltip parameters remain available. See the [canonical API record](../components/action-card.md) for exact types/defaults.

IsExpandedChanged sends the next Boolean state, not an empty callback. Href has precedence over OnClick; action and disclosure are separate siblings. DeferredLoading is one-time deferred mounting, not repeated unmount-on-collapse.

## State and theme coverage

| State | Primary control | Disclosure | Card / panel |
|---|---|---|---|
| Rest | Neutral text and surface | Neutral icon/button | Standard elevation and border |
| Hover | Native hover surface | Native hover surface | No implied whole-card click target |
| Pressed | Native pressed surface | Native pressed surface | No custom key simulation |
| Focus-visible | 2px outline and offset | 2px outline and offset | Tooltip root is keyboard reachable |
| Expanded | aria-expanded=true on disclosure owner | Chevron rotation | Panel becomes visible and stays mounted after first load |
| Disabled | Native button disabled or unavailable link | Native disabled button | No active class; callback/navigation suppressed |
| Light / dark | Existing semantic theme tokens | Existing stroke/background tokens | No new global theme variable |
| Forced colors | System colors and visible focus | System colors and visible focus | Canvas/CanvasText boundaries |
| RTL | Logical inline alignment | Chevron mirrors as required | DOM and focus order remain unchanged |
| Responsive | Header wraps on narrow layouts | Maintains a separate target | Panel width remains constrained to parent |
| Reduced motion | Shortened control transitions | Chevron motion reduced | No new motion primitive |

The first board establishes anatomy, sibling controls and public API; the second defines control states and theme examples; the third defines keyboard order, RTL, responsive constraints and validation gates.

## Keyboard and accessibility

There is no roving tab index, arrow-key navigation, focus trap or bespoke Enter/Space handler. Native controls are the keyboard contract. The sequence is primary button/link, each control in HeaderAction, separate disclosure button, then panel descendants, following DOM order. The group wrapper does not collapse child tab stops.

The root group is labelled by the card title unless caller-provided aria-label or aria-labelledby is present. Tooltip/TooltipContent attaches to the root through the shared base class; the root receives tabindex=0 when a tooltip is present unless the caller supplies tabindex. Disabled primary buttons use native disabled semantics; disabled links have no href, expose role=link and aria-disabled=true, and leave sequential focus. aria-expanded is rendered as explicit true/false text, and aria-controls references the panel ID.

## RTL, layout and tokens

The DOM order is not manually reversed. Flex row direction follows the surrounding writing direction; text alignment and spacing use logical properties where applicable. Narrow headers may wrap. No direction-specific tab order or new component tokens are introduced.

Styles consume existing neutral foreground/background/stroke, elevation, radius, typography, focus, motion-duration and easing variables. Forced-colors styling uses platform system colors. Browser-emulated forced colors are not a substitute for native Windows Contrast Themes testing.

## Implementation parity and open gates

The canonical implementation is in src/Bluent.UI/Components/ActionCardComponent/; style sources are _action-card.scss and _action-card-group.scss. The demo route is /components/action-cards. Renderer tests are in ActionCardRenderSemanticsTests.cs.

The local source/build/renderer and browser checkpoints are documented in [the component record](../components/action-card.md) and [browser evidence README](../quality/evidence/issue-453/README.md). Chrome/Edge × WebAssembly/Production InteractiveServer passed 64/64 local browser assertions; 20 screenshots passed byte/dimension/nonblank/hash integrity checks. This is not approved Penpot pixel-diff parity. Native OS contrast, spoken assistive technology, human design sign-off and exact-head hosted CI remain separate acceptance gates. A design board or successful build alone does not establish final acceptance.
