# NavList — Fluent 2 design and API contract (#466)

> **Engineering decision record · AI REVIEWED · PENDING SIGN-OFF.** The visual and interaction proposal is editable in the owned Bluent v3 Penpot file. The three boards have passed this implementation review, but maintainer/human design approval and pixel-diff sign-off are not claimed.

## 1. Ownership and references

- Issue: https://github.com/vrassouli/Bluent/issues/466
- Branch: `v3/issue-466-navlist` → `bluent-v3`
- Canonical v3 component record: [NavList](../components/nav-list.md)
- Source/API/asset inventory: [NAVLIST-API-ASSET-INVENTORY.md](NAVLIST-API-ASSET-INVENTORY.md)
- Source: `src/Bluent.UI/Components/NavListComponent/`
- Styles: `src/Bluent.UI/Styles/Components/_nav-list.scss`
- Keyboard focus helper: `src/Bluent.UI.Scripts/src/NavList/NavListKeyboard.ts`
- Shared lifecycle owners: `BluentUiComponentBase`, `NavigationManager` and `Drawer`
- Fluent reference: https://fluent2.microsoft.design/components/web/react/core/nav/usage/
- WAI-ARIA reference: https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/examples/disclosure-navigation/
- Owned Penpot file: `b64f6665-c9ab-80b5-8008-c4ac99d9d000`; #466 page `68e15949-3fec-800f-8009-135751a6a635`; boards `68e15949-3fec-800f-8009-1357a94cdfa0`, `68e15949-3fec-800f-8009-1357ab568e84`, `68e15949-3fec-800f-8009-1357ae70a508`.

## 2. Source/API boundary

Preserve every existing direct `NavList` and `NavItem` parameter. Do not invent `Orientation`, `Size`, `Appearance`, `Density`, `SelectedItem`, new click callbacks, custom keyboard mode or menu-specific API. `Expanded` / `ExpandedChanged` remain the group state contract; `Href` remains the native route destination; `Options` remains the sibling item-action region. Inherited Tooltip and common component parameters remain source-owned.

The intentional v3 change is semantic rendered structure, not the public CLR signature. Consumers must not rely on the previous private `div` hierarchy or click-on-container behavior.

## 3. Semantics matrix

| Composition | Native markup | Required semantics |
|---|---|---|
| Navigation root | `<nav><ul>` | Consumer-supplied accessible landmark name via `aria-label` or `aria-labelledby`; no `role=menu` |
| Leaf route | `<li><a href>` | Native anchor navigation; `aria-current=page` when route-active |
| Expandable group without route | `<li><button><ul>` | Native disclosure button; accessible name; `aria-expanded`; valid `aria-controls` ID reference |
| Expandable group with route | `<li><a> + <button><ul>` | Route and disclosure are sibling controls; never put nested links inside the anchor or button |
| Item actions | Separate sibling options region | Consumer-named native action controls; no nested interactive descendants in route/disclosure controls |
| Disabled route | Non-interactive text | No actionable `href`; disabled state exposed; not keyboard navigable as an anchor |

Navigation uses list/link/disclosure semantics, not an ARIA application menu. Do not add `role=menu`, `role=menuitem`, roving tabindex or an invented composite-widget keyboard system.

## 4. Keyboard and focus contract

- Enabled anchors, disclosure buttons and consumer-provided item actions remain in natural browser Tab / Shift+Tab order.
- Enter activates the current native link or disclosure button. Space toggles a focused native disclosure button.
- Escape closes the nearest expanded disclosure group and restores focus to that group's disclosure button. In a nested tree, Escape may be pressed again to close its expanded parent.
- Moving focus between controls inside the same NavList does not close groups. When focus leaves the navigation landmark, expanded groups close.
- A parent-controlled collapse while focus remains inside the submenu returns focus to the disclosure button before/when the hidden descendants are removed.
- Do not use global document key listeners. The only new JS helper asks whether `document.activeElement` is still contained by the NavList root; the module is lazy-loaded and disposed with the root component.

## 5. Drawer and lifecycle ownership

Drawer remains the only owner of overlay, modal focus containment, outside dismissal and Drawer focus restoration. NavList retains its existing `AutoCloseDrawer` behavior when a route link is activated. NavList does not create an overlay, portal, second focus trap or second dismissal system. Existing `NavigationManager.LocationChanged` subscriptions are detached in `DisposeAsync`. The inherited Tooltip still attaches to the primary focusable element; therefore the component ID and safe consumer attributes are placed on the actual anchor/button, not the structural `<li>`.

## 6. Fluent 2 visual direction

Use a restrained navigation treatment: neutral surface at rest, subtle hover/pressed feedback, clear current destination and active-ancestor treatment, visible focus indication independent of selection, consistent icon alignment, and nested indentation. Compact mode remains the existing NavList parameter and must preserve accessible names; it is not a new density API. Use logical CSS spacing, RTL-aware directional chevrons, existing semantic tokens only, system colors in forced-colors and reduced-motion overrides. Drawer owns the narrow-screen overlay behavior; NavList must not create a second responsive Drawer pattern.

## 7. Known limitations and exclusions

- No roving tabindex, typeahead, `role=menu`, or orientation API is introduced.
- No new NavList-owned focus trap, portal, or global key listener is introduced.
- Native OS High Contrast and spoken Narrator/NVDA/VoiceOver acceptance are separate gates; browser forced-colors emulation cannot stand in for native OS validation.
- The three editable design boards are labelled AI REVIEWED · PENDING SIGN-OFF; no human design acceptance or pixel-diff parity is claimed.
- The broad library-wide #421 coverage program remains separately in progress; this issue adds a NavList-specific showcase and tests, not closure of #421.

## 8. Review checklist

- [ ] Design review and implementation parity accepted against the three Penpot boards.
- [x] Direct public parameters inventoried and preserved in the renderer contract test.
- [x] Root/list/disclosure/route/Options DOM structure covered by focused HtmlRenderer tests.
- [x] Local Chrome/WASM 19/19 assertions recorded on task branch: Space/Enter disclosure activation, nested Escape focus return, semantic DOM focus order, IDREFs, RTL specimen, named modal Drawer/initial focus, AutoCloseDrawer behavior and 320px/390px viewport checks. Synthetic CDP Tab injection is not treated as physical keyboard evidence. A separate headed Chrome run uses macOS system keyboard input: 13 trusted key events verify seven sequential Tab destinations, Enter/Space disclosure toggles, and nested Escape focus restoration. Headed Chrome also verifies the normal 250ms Drawer animationend, dialog removal, same-document fragment navigation and launcher focus return for NavItem auto-close; Drawer-owned Escape dismissal and the zero-motion fallback are verified separately. Windows contrast/screen-reader acceptance and hosted exact-head CI remain pending.
- [ ] Native OS contrast and relevant spoken AT evidence evaluated or explicitly left unclaimed.
- [ ] Release builds, full tests, docs/Skill contracts and exact-head hosted CI passed.
