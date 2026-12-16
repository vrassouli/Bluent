# NavList — Bluent v3 implementation record (#466)

> **Development-only, unreleased v3 task branch.** This record describes work on `v3/issue-466-navlist`, targeting `bluent-v3`. It does not change the released 2.x contract or imply a stable NuGet release. The existing [2.x NavList reference](../../components/nav-list.md) remains authoritative for released consumers.

## Child component scope split

NavItem now has an independent child-component implementation record under [Issue #518](nav-item.md). That task owns row-level route state, disabled/current visual treatment and item-level design/API evidence. This parent record continues to own NavList's root landmark, list composition, keyboard boundary, Escape handling, focus restoration and Drawer integration. The two scopes are independently tracked; completion of one does not imply completion of the other.

## Identity and maturity

| Field | Value |
|---|---|
| Family / issue | NavList and NavItem / [#466](https://github.com/vrassouli/Bluent/issues/466) |
| Parent / phase | Epic #416 / Interactive Components / sequence 39 of 66 |
| Branch / target | `v3/issue-466-navlist` → `bluent-v3` |
| Package / namespace | `Bluent.UI` / `Bluent.UI.Components` |
| Source | `src/Bluent.UI/Components/NavListComponent/` |
| Styles | `src/Bluent.UI/Styles/Components/_nav-list.scss` |
| JS module | `src/Bluent.UI.Scripts/src/NavList/NavListKeyboard.ts` |
| Interop | `src/Bluent.UI/Interops/NavListKeyboardInterop.cs` |
| Showcase | `/components/nav-lists` · `src/Bluent.UI.Demo.Pages/Pages/Components/NavLists.razor` |
| Focused renderer tests | `tests/RegexSampleGeneratorTest/NavListRenderSemanticsTests.cs` |
| Design maturity | Three editable Figma fallback boards; **DELEGATED DESIGN ACCEPTED** (not independent human sign-off or pixel-diff certification) |

## Design provenance

The approved design fallback is the existing [Bluent v3 Design System Figma working file](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc), page `00 · Foundation research (#417)` (`0:1`). Penpot was not available during this task session; repository policy explicitly permits this Figma working file as fallback. Three editable boards document the component:

- [Anatomy, public API and disclosure model](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc?node-id=298-3) (`298:3`).
- [Visual states, themes and responsive behavior](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc?node-id=298-45) (`298:45`).
- [Keyboard, accessibility, RTL and Drawer ownership](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc?node-id=298-89) (`298:89`).

All three boards are marked **DELEGATED DESIGN ACCEPTED** after source/API/interaction parity review. This is the maintainer-delegated task decision, not an independent human designer signature, third-party sign-off or pixel-diff certification.

## Source-backed public API

`NavList` direct parameters remain `ChildContent`, `Compact` and `CollapsedWidth` (default `44px`). `NavItem` direct parameters remain `Text`, `Icon`, `Href`, `Match`, `ChildContent`, `Options`, `Expanded`, `ExpandedChanged` and `AutoCloseDrawer` (default `true`). Existing inherited component and Tooltip parameters remain source-owned. No new public parameter, enum, service or package is introduced.

The public API remains unchanged; the rendered DOM contract is intentionally improved:

- Root uses a native `<nav>` landmark and a semantic `<ul>`. Consumers provide a useful landmark name with `aria-label` or `aria-labelledby`.
- Each `NavItem` is represented by a `<li>`. Leaf destinations remain native anchors; current routes emit `aria-current="page"`.
- Expandable non-link groups use a native disclosure `<button>` with `aria-expanded` and `aria-controls` pointing to the nested `<ul>`.
- An expandable item that also has `Href` renders a sibling route anchor and disclosure button. It never wraps nested links in an anchor or button.
- `Options` remains a separate sibling action region. It is not nested inside the route link or disclosure control.
- Disabled route items do not emit an active `href`; their text is non-interactive and marked disabled for assistive technology.

The complete direct parameter/type and DOM/asset inventory is in [the API and asset inventory](../design/NAVLIST-API-ASSET-INVENTORY.md).

## Interaction and ownership contract

- Use ordinary browser Tab / Shift+Tab order across enabled links, disclosure buttons and item actions. There is no custom roving tabindex, `role="menu"`, or `role="menuitem"` for application navigation.
- Enter activates the focused link or disclosure button. Space activates the native disclosure button.
- Escape collapses the nearest expanded group and returns focus to that group's disclosure control. In a nested tree, a subsequent Escape can collapse the expanded parent.
- When focus leaves the NavList landmark, expanded groups are collapsed. Moving focus between controls inside the same NavList does not collapse them.
- If a controlled `Expanded` value changes from true to false while focus is inside the submenu, focus returns to its disclosure control.
- The existing NavigationManager location subscription is detached during disposal. A native keydown listener is attached only to the owning NavList root; it resolves the nearest expanded group within that same navigation landmark, prevents a single Escape event from collapsing multiple ancestors, and is detached with the component. The .NET callback reference and JS module reference are also disposed.
- Drawer remains the owner of overlay, modal focus containment, outside dismissal and Drawer focus restoration. `AutoCloseDrawer` retains its existing behavior on route activation. NavList adds no second Drawer, portal or focus trap.
- RTL is inherited from the host; logical spacing and directional chevrons adapt. Reduced-motion and forced-colors styles use media queries and system colors respectively.

The detailed design and accessibility decisions, including known limitations, are in [the design/API contract](../design/NAVLIST-DESIGN-AND-API-CONTRACT.md).

## Demo coverage

The `/components/nav-lists` page currently demonstrates route links, a nested group, an expandable group with its own destination, disabled navigation, sibling `Options` actions, Compact presentation, RTL inheritance and a named modal Drawer containing NavList. The Drawer showcase demonstrates its own modal focus/dismissal ownership and contrasts `AutoCloseDrawer=false` with the default close-on-route behavior. This is an issue-scoped showcase; it is not evidence that the broader #421 library-wide demo/coverage program is complete.

## Verification checkpoint — 2026-12-11

| Evidence type | Result | Boundary |
|---|---|---|
| Focused HtmlRenderer semantics | **8/8 passed** | Static rendering does not exercise browser event dispatch or focus movement. |
| `Bluent.UI` Release build | **0 warnings / 0 errors** | Local Release build passed. |
| `Demo.Pages`, `Demo` and `Demo.SSR` Release builds | **0 warnings / 0 errors** | All three local Release builds passed. |
| Sass component build | Passed | Not a browser visual check. |
| JS bundle | Passed | ESM and global bundles built; package assets synchronized. |
| Real browser | **19/19 Chrome/WASM assertions passed** | Local CDP verifies disclosure Enter/Space/Escape, nested focus return, native focusable DOM order, RTL, named modal Drawer, initial focus, AutoCloseDrawer false/true transition and 320px/390px overflow. Headed Chrome verifies the normal 250ms fade-out/animationend and focus return for NavItem auto-close (`chrome-wasm-drawer-autoclose-headed.json`) and Drawer-owned Escape dismissal (`chrome-wasm-drawer-escape-headed.json`); zero-motion fallback is verified in `chrome-wasm-drawer-zero-motion.json`. A separate headed run verifies live macOS system Tab, Enter, Space and Escape input (13 trusted key events). Not hosted CI, native OS contrast or spoken AT. |
| Native keyboard input | **13/13 trusted key events** | Headed Chrome received macOS system Tab/Enter/Space/Escape input; 7 successive Tab destinations matched the DOM order, Enter/Space toggled disclosure controls, and nested Escape restored focus at each level. See `chrome-wasm-native-keyboard-headed.json`. |
| Native OS contrast / spoken AT | **Not run** | No Windows High Contrast, Narrator, NVDA or VoiceOver acceptance is claimed; Chrome emulation and macOS keyboard input do not replace those checks. |
| Theme / forced-colors | Chrome emulation for dark, forced-colors and reduced-motion together; 2px focus ring resolves to system `Highlight`, dark foreground resolves to `#d6d6d6`, 5 named navigation landmarks in AX tree. | Native Windows High Contrast and spoken AT remain separate acceptance gates. |
| Full local Release suite | **544/544 passed** | `RegexSampleGeneratorTest` on the merged NavList + current `bluent-v3` base tree. |
| Popover regression / source contracts | **WASM 124/124; production InteractiveServer 93/93; source 36/36; foundation 8/8; bundle 34/34** | Local Chrome runtime and source/foundation contract evidence. |
| Hosted exact-head CI | **Pending after final push** | Exact-head matrix must pass on the final pushed task head; predecessor-SHA runs are historical only. |

Retained issue-specific evidence and subsequent updates belong in [the #466 evidence log](../quality/evidence/issue-466/README.md).

## Migration and release boundary

The direct CLR parameter surface is preserved. The intentional compatibility change is rendered DOM/interaction structure: consumers that depended on private `div` selectors, wrapper IDs or click-on-parent behavior must review their CSS/DOM assumptions. Route anchors remain anchors; group disclosure is a distinct button. The 2.x reference, CSS assets and packages are not edited. This v3 implementation remains unreleased until the v3 task PR is reviewed and merged into `bluent-v3`.


### Escape and nested groups

Escape is handled by a native keydown listener attached to the owning NavList root. It collapses only the nearest expanded group containing the focused element and restores focus to that group's disclosure button; a subsequent Escape closes its parent. The listener is scoped to the owning navigation landmark, ignores nested NavList roots, and is removed with the component.
