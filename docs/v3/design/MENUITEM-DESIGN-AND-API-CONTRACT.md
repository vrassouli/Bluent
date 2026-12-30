# MenuItem (#517) — accepted design and API contract

> **Status: merged into `bluent-v3` by PR #612 on 2026-12-09 · unreleased.**

This is the authoritative #517 component contract and retained design/API decision. Implementation was merged into `bluent-v3` by PR #612 from exact head `c21089ad44355f5ff191f5f4824a6ae86fb058dc`; Issue #517 is closed/completed. The v3 package remains unreleased.

## Ownership

| Owner | Owns | Does not own |
|---|---|---|
| [Menu #461](https://github.com/vrassouli/Bluent/issues/461) | Root trigger, root surface, root name, placement and root lifecycle | Item activation or submenu-item state |
| [MenuList #462](https://github.com/vrassouli/Bluent/issues/462) | One `role=menu` list, direct-child order, focus entry, sibling navigation, Home/End and typeahead | Leaf activation, link navigation and item disabled state |
| **MenuItem #517** | Leaf/link/submenu item role and state, activation guard, disabled non-activation, submenu disclosure and item-to-child focus handoff | Parent sibling navigation, root Menu lifecycle or generic Popover mechanics |
| Shared Popover | Detached surface, placement, transition, stack, dismissal, shared focus lifecycle and the sole menu keyboard dispatcher | Which item activates or which sibling is next |

## Public API

The direct public parameters are unchanged:

| Parameter | Type | Contract |
|---|---|---|
| `Title` | `string` | Required visible item title and default accessible name |
| `OnClick` | `EventCallback` | Optional leaf activation callback |
| `ChildContent` | `RenderFragment?` | Null means leaf/link; non-null means submenu |
| `Icon` | `IconDefinition?` | Optional decorative icon |
| `Checked` | `bool` | Visual checkmark marker only |
| `Data` | `object?` | Metadata passthrough; preserved for TabList overflow consumers |
| `Href` | `string?` | Non-empty value selects native link mode |

Inherited members remain available: `Id`, `Class`, `Style`, `AdditionalAttributes`, `Tooltip`, `TooltipContent`, `TooltipPlacement`, `TooltipAppearance` and `DisplayTooltipArrow`. There is no direct `Disabled`, `CheckedChanged`, `SelectionMode`, `Checkable`, `SubmenuPlacement` or keyboard callback parameter.

## Accepted item behavior

### Leaf and link

- A leaf uses `role=menuitem` and `tabindex=-1`; visible `Title` names the item. Decorative icon/check visuals remain `aria-hidden`.
- An enabled non-empty `Href` renders a native `<a href="...">`; native navigation is preserved.
- If both `Href` and `OnClick` are supplied, the anchor remains native. `OnClick` is invoked once by the item activation handler and does not cancel native navigation; no cancellation API is added.
- Before invoking a leaf callback, the owning Popover closes and the close render is flushed. This prevents callback-driven menu rerender from racing the close interop.

### Disabled

- Disabled state is expressed only through the inherited Boolean `AdditionalAttributes["disabled"]` value. No public `Disabled` parameter is introduced.
- Both disabled leaf and disabled submenu trigger expose `aria-disabled="true"`.
- A disabled link is not an active anchor: it renders as a non-link menuitem, with no `href` and no native `disabled` attribute on the fallback `div`.
- Disabled entries remain in the MenuList Arrow/typeahead focus sequence, following the accepted APG-aligned #462 decision, but never activate.
- Disabled items reject pointer, Enter, Space, submenu-open keys and hover-based opening. The hard activation guard belongs to MenuItem; MenuList retains traversal ownership.
- Disabled submenu triggers keep truthful `aria-haspopup="menu"`, `aria-expanded` and `aria-controls`. The nested Popover listener remains registered so a live disabled-to-enabled change is supported; disabled styling suppresses pointer events and `aria-disabled` blocks the shared keyboard dispatcher.

### Submenu

- A submenu trigger is one `role=menuitem` in the parent list and exposes `aria-haspopup="menu"`, truthful `aria-expanded` and an `aria-controls` reference to its own Popover surface.
- The existing shared Popover owns the detached surface, positioning, dismissal and focus stack. Opening a child moves focus into the child MenuList; Escape closes the active child and restores focus to its exact connected owner trigger.
- Horizontal submenu keys follow computed direction in RTL. MenuItem must not register a second keydown handler or document-level keyboard engine.
- Child content uses the existing MenuList composition; the detached Popover surface does not introduce another `role=menu`.

### Checked and Data

- `Checked` remains a visual marker. It does not create `menuitemcheckbox`/`menuitemradio`, `aria-checked`, a toggle callback or selection model.
- `Data` remains available as a metadata bridge for generated MenuItems such as TabList overflow. MenuItem does not interpret it internally.

### Attribute ownership

MenuItem owns structural identity, role, tabindex, disabled ARIA, submenu disclosure state and its activation/keyboard event boundary. Conflicting unmatched attributes must not override those values or inject a competing `onclick`/keyboard handler. Safe consumer attributes such as `aria-label`, `data-*`, `target` and `rel` remain forwarded. Use the `Href` parameter for link mode, not an unmatched `href` attribute.

## Design provenance

Owned Penpot file **Bluent v3 Design System**: file `b64f6665-c9ab-80b5-8008-c4ac99d9d000`, Page 81 `6b3b1721-c479-8045-8009-0fc0b1d41490`.

- Anatomy / Public API: `6b3b1721-c479-8045-8009-0fc0b2079281`
- Visual States / Light & Dark: `6b3b1721-c479-8045-8009-0fc0e388314a`
- Keyboard / ARIA / RTL: `6b3b1721-c479-8045-8009-0fc0ee05d262`

The three editable boards were exported and visually inspected. The delegated maintainer design/API decision was accepted on 2026-12-07; this is not an independent third-party human designer signature or pixel-diff certification.

## Implementation acceptance matrix

| Area | Required evidence |
|---|---|
| API | Exact public parameter inventory; no public API drift; inherited base members documented |
| Leaf/link | Native anchor when enabled, non-link disabled fallback, one callback, preserved native navigation |
| Disabled | Truthful `aria-disabled` on both branches; no pointer/key/hover activation; focus participation retained |
| Submenu | One child MenuList role, correct disclosure ARIA, one open request, focus handoff and Escape return |
| RTL | Logical horizontal open/close keys, chevron orientation and detached-surface direction |
| Checked/Data | Visual-only check marker; Data passthrough intact |
| Attributes | Structural ARIA cannot be contradicted; safe attributes and Tooltip behavior remain |
| Consumers | Menu, Button dropdown, Toolbar/Overflow, TabList overflow and nested submenu |
| Runtime | Chrome/Edge × WebAssembly/InteractiveServer; real pointer/keyboard, AX tree, callback counts and exact SHA |
| Migration | Intentional v3 disabled behavior documented; no stable package/release implied |

## Implementation and merge verification (2026-12-09)

PR #612 merged into `bluent-v3` as `ce77f1eab84f202693ad9dc4a7dec5cf4077dd49` from exact reviewed head `c21089ad44355f5ff191f5f4824a6ae86fb058dc`. Exact-head GitHub Actions passed **13/13 workflows**, including the Menu Runtime Contract and Real Compatibility Browsers. Historical task verification: focused MenuItem renderer **7/7**, Menu/MenuList regressions **9/9**, full Release solution **505/505**, warning-as-error Release builds **0 warnings / 0 errors**, Popover JS bundle **32/32**, foundation compatibility **8/8**, and four-cell Chrome/Edge × Debug WASM/production InteractiveServer **108/108** (27 assertions per cell).

Issue #517 is closed/completed. Its body retains earlier planning text that calls boards DRAFT, Project #5 Backlog and keyboard decisions unaccepted; that text is stale relative to the merged PR and completed issue metadata. Project #5 card status is not independently verified here. The three Page 81 boards were accepted under maintainer-delegated design review; this is not an independent third-party human design signature or pixel-diff. Native Windows Contrast Themes and spoken Narrator/NVDA/VoiceOver remain unverified. MenuItem v3 remains unreleased; no stable package, release or deployment is implied.
## Related sources

- [Issue #517](https://github.com/vrassouli/Bluent/issues/517)
- [Menu #461](https://github.com/vrassouli/Bluent/issues/461)
- [MenuList #462](https://github.com/vrassouli/Bluent/issues/462)
- [Menu family integration contract](MENU-FAMILY-INTEGRATION-CONTRACT.md)
- [MenuList design/API contract](MENULIST-DESIGN-AND-API-CONTRACT.md)
- [WAI-ARIA APG Menu and Menubar Pattern](https://www.w3.org/WAI/ARIA/apg/patterns/menubar/)
- [Fluent 2 Menu usage](https://fluent2.microsoft.design/components/web/react/core/menu/usage)
