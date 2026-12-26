# ContextMenu — design and API contract

- Issue: [#768](https://github.com/vrassouli/Bluent/issues/768)
- Status: Implementation and local acceptance complete; PR/hosted exact-head CI pending; unreleased v3.
- Authoritative tool: **Penpot through VHD-Penpot**. Figma is not part of this task.
- File: Bluent v3 Design System, `b64f6665-c9ab-80b5-8008-c4ac99d9d000`
- Page: `141 · ContextMenu · #768`, `be0cce50-6da6-80bd-8009-27c9b418a060`
- Board 141: `141 · ContextMenu anatomy, interaction & accessibility · #768 · AI REVIEWED · SIGN-OFF PENDING`, `be0cce50-6da6-80bd-8009-27c9b4343f0d`
- Boards 142 and 143: `be0cce50-6da6-80bd-8009-27cc4bf92acd` and `be0cce50-6da6-80bd-8009-27cc4d2dc367`; both are **AI REVIEWED · DESIGN ACCEPTED**.
- Created: 2026-12-26.
- Design state: **DELEGATED AI DESIGN REVIEW ACCEPTED · ENGINEERING PARITY CHECKED**. The three editable engineering boards were compared with the actual Chrome screenshots and implementation. ContextMenu passed 160/160 browser assertions and the shared Popover regression passed 434/434. This is not an independent human designer signature or pixel-diff certification.

## Product intent

Expose contextual commands at the location where the user invoked them, without requiring every consumer to compose native event listeners, a positioning layer, menu semantics, focus restoration and touch fallback independently.

The component must reuse Bluent's existing menu and overlay infrastructure. It is not a second Menu or Popover implementation.

## API decision

The public component is `Bluent.UI.Components.ContextMenu` in `Bluent.UI`.

| Direct parameter | CLR type | Required | Decision |
|---|---|---:|---|
| `ChildContent` | `RenderFragment` | Yes | Consumer-owned invocation target. |
| `Items` | `RenderFragment` | Yes | Consumer-owned MenuItem/MenuItemGroup/MenuDivider content. |

No direct parameters are added for open state, placement, command execution, item collection, focus, dismissal, touch threshold or keyboard handling. Existing inherited `BluentUiComponentBase` parameters remain available and unchanged.

## Composition and ownership

- ContextMenu owns the target host, native contextmenu subscription, touch fallback and invocation coordinates.
- Popover owns the surface host, Floating UI positioning, viewport collision handling, portal, theme/direction propagation, Escape/outside dismissal, focus restoration and disposal.
- MenuList owns the single menu role, item traversal and keyboard navigation.
- MenuItem/MenuItemGroup/MenuDivider own their existing item semantics and nested submenu composition.
- Consumers own command callbacks and the accessible/focusable target content.

The ContextMenu host uses `display: contents` to avoid an additional layout box. It registers as a non-click Popover trigger; only native contextmenu or the touch fallback opens it. Eligible focusable descendants outside native form controls, contenteditable regions and explicit ignore regions are disclosure targets and receive `aria-haspopup`, `aria-expanded` and `aria-controls`.

## Invocation decision

1. **Native first:** listen for the browser `contextmenu` event on the registered target. Prevent the browser menu only for eligible descendants within that target.
2. **Mouse:** use the event's `clientX/clientY` as a virtual reference. Do not derive coordinates from the host's bounding rectangle.
3. **Keyboard:** when the browser emits a zero-coordinate contextmenu event (Context Menu key or Shift+F10), anchor to the focused target's logical lower edge. Use the right edge for RTL and the left edge for LTR.
4. **Touch:** listen for primary touch Pointer Events. If native contextmenu arrives first, cancel the fallback and open once. Otherwise open after 550 ms stationary hold.
5. **Cancellation:** movement beyond 8 CSS pixels, pointerup, pointercancel, secondary pointer/multi-touch, scroll, window blur and component disposal cancel a pending hold.
6. **Activation safety:** after a successful long press, suppress the synthetic click for the same pointer/target so a context invocation cannot also activate the underlying button/link.
7. **Race safety:** deduplicate native and fallback events close in time and at the same invocation point.

The fallback is scoped to the ContextMenu target. It must not set global `touch-action: none`, block scrolling or globally disable text selection. WebKit touch-callout suppression is applied only while the long-press gesture is pending/open and is removed on release/cancellation.

## Native editing exclusions

Preserve browser editing context menus for input, textarea, select and contenteditable descendants. Also respect `data-bui-context-menu-ignore` on any descendant. Do not stop propagation for ignored events or prevent their default browser behavior.

## Positioning and dismissal

Use a Floating UI virtual reference with `contextElement` set to the target host. Pass it through the existing Popover positioning path so `offset`, `flip`, `shift`, viewport padding, autoUpdate, portal/theme and cleanup behavior remain shared. Default offset is 4 px and collision padding is 8 px.

Popover owns Escape, outside interaction and focus restoration. Store the original active element or the closest focusable invocation target; do not force focus back to the ContextMenu wrapper when the consumer invoked the menu from a nested button.

## Accessibility decisions

- ContextMenu's unmatched `aria-label` / `aria-labelledby` are consumed and routed to MenuList. They are mutually exclusive.
- If neither is supplied, MenuList uses "Context menu" as its accessible name.
- MenuList remains the only `role="menu"` element. Do not add another menu role to Popover's surface.
- Eligible focusable descendants (native buttons, links and explicit tabindex targets) expose the context-menu disclosure state; do not add a new tab stop or override native form controls, contenteditable or ignored descendants.
- ContextMenu does not make arbitrary child content focusable. Keyboard invocation requires a consumer-owned focusable target.
- Existing MenuList/MenuItem keyboard behavior, nested submenu behavior and disabled semantics remain authoritative.
- Do not claim native Windows contrast or spoken screen-reader acceptance from renderer output or browser AX snapshots.

## Visual contract

The Penpot engineering boards cover the contextual surface, target relationship, light/dark appearance, RTL direction and behavior/accessibility contract. Implementation must preserve:

- compact menu surface and item spacing consistent with the existing MenuList;
- existing semantic color and typography tokens rather than new hard-coded palette tokens;
- Light/Dark theme inheritance through Popover's portal;
- logical RTL placement and direction propagation;
- viewport flip/shift at edges and narrow sizes;
- reduced-motion and forced-colors behavior inherited from shared menu/overlay styles.

The AI-reviewed board is not a pixel-diff acceptance artifact. Visual comparison was a spot-check against retained browser screenshots. If later review finds a material visual/interaction mismatch, update the Penpot board through VHD-Penpot before accepting the code change.

## Acceptance matrix

| Scenario | Expected behavior | Evidence |
|---|---|---|
| Mouse right-click | One custom menu at client coordinates; browser menu prevented only inside eligible target | Browser probe |
| Context Menu key | Menu opens at focused target logical lower edge | Browser probe |
| Shift+F10 | Same behavior as Context Menu key | Browser probe |
| Touch with native contextmenu | Native event wins; fallback timer cancelled; one menu | Browser probe |
| Touch without native contextmenu | Stationary hold opens after 550 ms | Browser probe |
| Movement beyond 8 px | Pending fallback cancelled | Browser probe |
| Pointerup / pointercancel | Pending fallback cancelled; pending CSS state removed | Browser probe |
| Multi-touch / secondary pointer | Pending fallback cancelled | Browser probe |
| Scroll / blur / disposal | Pending timer and listeners cleaned up | Browser probe (component unmount and detached-target event) |
| Synthetic click after long press | Same pointer/target click suppressed once | Browser probe |
| Input / textarea / select / contenteditable | Native browser editing context menu not prevented | Browser probe |
| data-bui-context-menu-ignore | Native contextmenu not intercepted | Browser probe |
| Escape / outside pointer | Existing Popover dismissal contract | Browser probe |
| Focus restoration | Original focused/invocation target restored on close | Browser probe |
| Nested submenu | Existing MenuItem/MenuList behavior retained | Browser probe |
| RTL / Light-Dark / viewport edge | Direction, theme and collision behavior preserved | Browser probe |
| Forced-colors / reduced motion | Existing overlay/menu styling remains usable and transitions are reduced | Browser-emulated probe only; native OS contrast not tested |

| Dynamic child insertion | New native focusable descendants receive collapsed disclosure state while the menu is closed; caller-authored ARIA is preserved | MutationObserver + browser probe |
| Named menu and trigger AX tree | Browser accessibility tree exposes a named `menu` and expanded `button` target | Chromium `Accessibility.getFullAXTree` / `getPartialAXTree` in browser probe |
| Native HTML target disclosure | Native RTL button receives `aria-haspopup`, `aria-expanded` and `aria-controls` | Browser probe in Chrome/Edge × WASM/Server |

## Files and implementation mapping

- Component: `src/Bluent.UI/Components/ContextMenuComponent/ContextMenu.razor(.cs)`
- Popover settings bridge: `src/Bluent.UI/Components/PopoverComponent/PopoverSettings.cs`, `Popover.razor.cs`
- Runtime: `src/Bluent.UI.Scripts/src/Popover/Popover.ts`, `PopoverSettings.ts`
- Styles: `src/Bluent.UI/Styles/Components/_context-menu.scss`
- Showcase: `src/Bluent.UI.Demo.Pages/Pages/Components/ContextMenus.razor`
- Renderer/API tests: `tests/RegexSampleGeneratorTest/ContextMenuRenderSemanticsTests.cs`
- Compiled contract: `docs/v3/inventory/public-component-contracts.json`
- Task skill: `.agents/skills/bluent-v3-contextmenu/SKILL.md`
- Evidence: `docs/v3/quality/evidence/issue-768/README.md`

## Release and compatibility boundary

This is additive, unreleased v3 API. It belongs on `v3/issue-768-contextmenu` and its PR must target `bluent-v3`. Do not alter 2.x source, docs, assets, packages or releases. The maintainer explicitly requested the next v3 prerelease beta after this task is integrated into `bluent-v3` and the tagged release gates pass. This does not authorize a stable 2.x release, deployment or publication from any other branch.
