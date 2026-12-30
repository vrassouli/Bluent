# MenuList (#462) — design and API contract

> **Status: MERGED into `bluent-v3` on 2026-12-09 · API inventory complete · delegated design decisions accepted · unreleased.**
>
> This contract records the accepted MenuList design decisions under the maintainer’s standing delegation for Fluent-based design, the merged source/API boundary and the retained runtime evidence. Issue #462 is closed following replacement PR #611; the v3 package remains unreleased.

## 1. Purpose and ownership

MenuList is the semantic list container used by Bluent command menus. Its contract must work consistently whether it is rendered by the root Menu component, a Button Dropdown, a toolbar action, or another existing consumer.

| Owner | Owns | Does not own |
| --- | --- | --- |
| [#461 Menu](https://github.com/vrassouli/Bluent/issues/461) | Root trigger, root disclosure, detached root surface, root open/close, root Escape/focus return, root placement and direction handoff | MenuList child order/navigation, individual MenuItem activation or item selection |
| **#462 MenuList** | One semantic role=menu container; its accessible name; the ordered set of items belonging to that list; list entry and sibling keyboard navigation; Home/End and typeahead policy; list-scoped focus coordination | Root trigger lifecycle; leaf/link activation; disabled state/activation implementation; submenu trigger state/opening; checked/checkbox/radio semantics |
| [#517 MenuItem](https://github.com/vrassouli/Bluent/issues/517) | One menu entry: leaf, link, disabled entry, or submenu trigger; activation and disabled non-activation; item ARIA; submenu trigger state and item-to-submenu focus handoff | Sibling ordering and list navigation policy |
| Shared Popover | Detached surface portal, positioning/collision, open-surface stack, transitions, generic dismissal and reusable focus/lifecycle primitives | Menu-specific decisions about which item is next, whether a disabled item participates, typeahead matching or item activation |
| [#526 MenuDivider](https://github.com/vrassouli/Bluent/issues/526) / [#527 MenuItemGroup](https://github.com/vrassouli/Bluent/issues/527) | Their respective separator/group content semantics and visuals | The MenuList container and keyboard policy |

An interaction can cross these boundaries, but its decision/policy must have one owner. For example, #517 requests its submenu to open; Popover supplies generic portal/focus mechanics; the child MenuList owns navigation within that submenu.

## 2. Source/API inventory — verified current state

### 2.1 Direct component API

Current source:

- src/Bluent.UI/Components/MenuListComponent/MenuList.razor
- src/Bluent.UI/Components/MenuListComponent/MenuList.razor.cs

The only direct public component parameter declared by MenuList is:

| Parameter | Type | Current default / behavior |
| --- | --- | --- |
| ChildContent | RenderFragment? | Optional child content; consumers normally supply one or more MenuItem elements and may compose other menu content components |

There are no current direct public MenuList parameters for Items, orientation, active index, loop behavior, typeahead, selection mode, or focus strategy. Do not document or implement any of those as existing API.

Inherited members come from BluentComponentBase / BluentUiComponentBase:

- Id, Class, Style, AdditionalAttributes.
- Tooltip, TooltipContent, TooltipPlacement, TooltipAppearance, DisplayTooltipArrow.

AdditionalAttributes currently carries aria-label, aria-labelledby, and other caller-supplied host attributes. MenuList filters structural role, id, class, and style from that bag because those are rendered explicitly. It also consumes aria-label and aria-labelledby to build the list name. aria-labelledby takes precedence; otherwise the current fallback is aria-label="Menu".

The existing API is intentionally small. An API expansion is **not** authorized by this accepted contract.

### 2.2 Current render and internal registration

The current Razor markup emits one div with:

- role="menu";
- inherited Id, composed class, and Style;
- filtered caller attributes and one accessible-name attribute;
- a fixed cascading value of the MenuList instance to descendant content.

The code-behind maintains a private List<MenuItem>. MenuItem.OnInitialized calls MenuList.Add(this) and DisposeAsync calls MenuList.Remove(this). At present, this collection is used for layout decisions only:

- reserve the icon column if any registered item has an Icon;
- reserve the checkmark column if any registered item has Checked.

It is not currently a public item collection, a documented ordering API, or a complete keyboard-navigation controller. The design must account for dynamic child insertion/removal and reorder so the focus sequence follows the **rendered order**, not an assumed initialization order.

### 2.3 Current keyboard ownership

The current list-level menu key handler is in src/Bluent.UI.Scripts/src/Popover/Popover.ts, specifically handleMenuKeyDown, getEnabledMenuItems, focusMenuItem, and related helpers. It currently:

- resolves the active open Popover that contains focus and its role=menu descendant;
- filters menu items to those whose nearest role=menu is the current list, excluding nested submenu descendants;
- handles ArrowUp/ArrowDown, Home/End, and printable-character typeahead;
- wraps ArrowUp/ArrowDown at the ends;
- excludes `aria-disabled="true"`, hidden, and `display:none` entries from the navigation sequence;
- uses locale lowercasing and visible `textContent` prefix matching for typeahead, with a 700ms per-list buffer and repeated-character cycling; no explicit Unicode normalization is currently applied;
- performs item activation through the current MenuItem DOM/callback contract;
- coordinates nested submenu keys, outside/Tab dismissal and Escape through the shared Popover stack.

This proves there is a working starting point, but it does **not** mean Popover should permanently own list navigation. The accepted v3 contract assigns list policy to #462 and leaves Popover with generic interaction primitives; the merged implementation uses the one shared dispatcher rather than competing keyboard engines.

The current item source is separately owned by #517. MenuItem currently renders role="menuitem" and tabindex="-1"; it prevents activation from its own handler when disabled and delegates leaf activation to the shared menu keyboard path. Submenu triggers use a Popover and carry aria-haspopup, aria-expanded, and aria-controls. #462 must not take over those item contracts.

## 3. Existing consumer compatibility boundary

MenuList is already used outside root Menu. Source-backed consumers include:

- Menu root surface (#461);
- Button Dropdown and Split Button examples;
- ToolbarButton dropdowns;
- Overflow menu surface;
- Dock panel actions;
- Drawing canvas command menus;
- Component Lab and the InteractiveServer Button compatibility probe;
- property-editor samples (some currently commented out).

A #462 implementation must preserve those composition paths and must not assume a MenuList always has a parent root Menu or that it is always hosted by the same kind of Popover. It must also preserve arbitrary caller attributes, existing Id/Class/Style, inherited Tooltip behavior, and the icon/checkmark column behavior until a separately reviewed migration changes them.

The compatibility gate must run the same list contract through at least these contexts: root Menu, Button-managed Dropdown, ToolbarButton Dropdown, Overflow, and nested submenu. A test that passes only in Menu does not establish MenuList compatibility.

## 4. Accepted interaction contract — implementation baseline

The following behavior decisions are accepted for Bluent v3 under the maintainer-delegated Fluent design review. #517 retains its own item-level implementation/API ownership; this contract does not move #517 out of Backlog or authorize its implementation.

### 4.1 Semantic container and accessible name

- One MenuList instance produces exactly one semantic role="menu" container.
- Nested submenu content gets its own MenuList and its own role="menu"; its entries must not enter the parent list's sibling sequence.
- Each menu has a non-empty accessible name. Preserve the current aria-labelledby precedence, aria-label support, and fallback "Menu" during migration unless an explicit compatibility decision changes them.
- Decorative icons, checkmark placeholders and submenu chevrons remain excluded from accessible names.
- A menu opened by a trigger may be labelled by caller-provided aria-label or aria-labelledby; deriving its name from an owning Button trigger is a separate API/ownership question and must not be silently inferred.

### 4.2 List-scoped focus and navigation

Recommended target for a vertical popup menu:

| Key | Proposed list behavior |
| --- | --- |
| ArrowDown | Focus next item in this list; wrap from last to first |
| ArrowUp | Focus previous item in this list; wrap from first to last |
| Home / End | Focus first / last item in this list |
| Printable character | Move to the next matching item in this list using the 700ms buffer, repeated-character cycling, NFC normalization, locale-aware lowercase, and Persian Arabic Yeh/Kaf aliases in `fa` locale |
| Tab / Shift+Tab | Do not move among items; dismiss the open menu tree and allow normal browser tab order to continue |
| Escape | List does not independently close the root; Popover closes the active surface level and restores focus to its invoker |
| Enter / Space | Delegate activation to the focused MenuItem contract (#517); MenuList must not activate a leaf itself and then allow a second activation path |

The current item pattern uses DOM focus on `tabindex="-1"` entries. Retain one coherent DOM-focus model and keep visible focus aligned with the accessibility tree. **Ownership decision:** #462 owns list navigation policy and exactly one runtime navigation engine scoped to the currently active MenuList. The existing Popover JS may remain the shared event/interop dispatcher, but it must route to the current list and must not run a competing second keyboard engine. Refactor the existing path; do not attach duplicate document-level handlers. MenuItem (#517) owns activation and submenu state; Popover owns portal, dismissal and focus lifecycle mechanics.

The sequence must be formed from the current list's own menuitem descendants in rendered DOM order. It must exclude any descendant whose nearest `role="menu"` is a nested submenu. Hidden, removed, inert, or otherwise unavailable entries must not receive focus. Recompute from the live DOM when navigating so Blazor add/remove/reorder operations cannot leave a stale private registration order.

**Typeahead decision:** preserve the existing 700ms buffer and repeated-character cycling. Normalize both the input buffer and rendered item label to Unicode NFC, then apply locale-aware lowercase using the nearest MenuList `lang` (falling back to `document.documentElement.lang`). In `fa` locale only, canonicalize Arabic Yeh `ي` to Persian Yeh `ی` and Arabic Kaf `ك` to Persian Keheh `ک`. Preserve diacritics; do not strip marks, transliterate scripts or apply broad NFKC compatibility folding. Iterate Unicode code points rather than UTF-16 code units. Match the rendered accessible item label prefix while excluding decorative icon glyphs. Reset the buffer after its 700ms timeout, on focus leaving the list, menu close, IME composition, or a non-printable navigation key.

### 4.3 Disabled entries — accepted APG-aligned decision

The previous `Popover.getEnabledMenuItems()` implementation excluded `aria-disabled="true"` from arrow navigation. The current task-branch implementation uses `getNavigableMenuItems()` and retains disabled entries in the sequence. The #517 design handoff independently recommends the WAI-ARIA APG convention: disabled menu items stay focusable in the composite but cannot activate. APG is the selected Bluent v3 behavior under the maintainer-delegated design review.

**Accepted rule:** disabled menuitems participate in Arrow navigation and typeahead, expose `aria-disabled="true"`, and never activate by pointer, Enter, Space or submenu-open input. #462 owns their inclusion in the navigation sequence; #517 owns the item-level ARIA and hard non-activation guard. The #428 keyboard slice currently skips disabled items (208/208 historical browser assertions across Chrome/Edge × InteractiveServer/InteractiveWebAssembly), so its expected sequence must be updated deliberately. This is a documented keyboard compatibility change, not a source-only refactor. Keep the 2.x behavior untouched.

### 4.4 Submenus and nested lists

- The parent list's navigation sequence includes the submenu trigger as one item but excludes the submenu's child items.
- #517 owns submenu-trigger role/state, activation and the open/close action.
- When the child surface opens, focus enters the child MenuList. Its own ArrowUp/ArrowDown/Home/End/typeahead sequence is independent.
- Escape closes one active submenu level and returns focus to its owning parent item. A subsequent Escape may close the parent menu and return focus to the root trigger.
- Horizontal submenu open/close keys mirror in RTL. Direction must use the trigger/list's computed direction even when the surface is portalled.
- The parent list must retain stable ownership of the exact submenu trigger while the child list is open.

### 4.5 Content grouping, separators and selection

- The list container accepts composed content. MenuItemGroup (#527) and MenuDivider (#526) remain separately owned content components.
- Group headings and separators must not become menuitem focus targets. Their accessible semantics and presentation remain with their component owners.
- The current MenuItem.Checked bool only drives a visual checkmark column. It does not define whether an item is a checkbox, radio item, or static check indicator. Do not add aria-checked, menuitemcheckbox, or menuitemradio from that bool alone. #517 must first decide checkability, activation semantics, and controlled/uncontrolled state.

## 5. Design and visual review checklist

Current stylesheet: src/Bluent.UI/Styles/Components/_menu-list.scss.

Source-backed current layout includes a vertical flex column, 2px gap, minimum width 128px, maximum width 300px, neutral surface background, and MenuItem rows with a minimum height of 32px. Icon and checkmark columns are reserved across the list when any item requires them. The current stylesheet also provides disabled, hover/pressed, group, divider, and RTL submenu-chevron treatments.

These are current values/behaviors, not approved new Fluent token decisions. The source also sets a 290px maximum width on each MenuItem and 4px content gap; checkmark placeholders are 16px and icon slots are 20px. Fluent 2 Menu guidance caps the menu at 300px and recommends wrapping long labels. The merged #462 implementation adds a `:focus-visible` outline using the existing Button focus-ring host variable and Light/Dark fallbacks, plus a browser `forced-colors: active` system `Highlight` outline. Native Windows High Contrast White passed 40/40 on Edge Production InteractiveServer; High Contrast Black and spoken assistive technology remain unverified.

- list and item alignment when some entries have icons and others do not;
- checkmark column and mixed checked/unchecked rows;
- group heading and divider spacing;
- disabled focus/hover contrast and visible focus indication;
- long labels, wrapping, max width, clipping and narrow viewports;
- overflow consumers and detached surface scroll behavior;
- nested submenu offsets, placement and RTL chevron direction;
- Light, Dark, brand, forced-colors and high-contrast behavior.

The three editable Penpot proposal boards are now present in the owned **Bluent v3 Design System** file (`b64f6665-c9ab-80b5-8008-c4ac99d9d000`), page **15 · Bluent native control drafts** (`07c521b9-e441-80bd-8008-c4d95657c458`): anatomy/API (`6b3b1721-c479-8045-8009-0f0804fbaed7`), visual states/composition (`6b3b1721-c479-8045-8009-0f083fe9f268`), and keyboard/accessibility/RTL (`6b3b1721-c479-8045-8009-0f085ae34f89`). All three boards are titled **DESIGN ACCEPTED** under the maintainer's standing delegation for Fluent-based task design. The anatomy/API, visual states/composition, and keyboard/accessibility/RTL boards record the implemented decisions and source dimensions. This delegated task-level acceptance is not an independent third-party human designer signature, automated pixel-diff certification, native Windows Contrast Themes validation, or spoken assistive-technology acceptance.

## 6. Required acceptance matrix for #462

| Area | Required evidence |
| --- | --- |
| API baseline | Exact public parameter inventory; no accidental public API drift; inherited base parameters documented |
| Semantic role/name | Exactly one named role="menu" per list; nested list has its own role/name; no duplicate role from the detached surface |
| Child registration/order | Dynamic add/remove/reorder; list sequence matches rendered order; nested submenu descendants excluded |
| Keyboard | ArrowUp/Down wrap; Home/End; typeahead including repeated characters and non-ASCII labels; documented Tab/Shift+Tab exit |
| Disabled | Disabled entries remain in Arrow/typeahead order; activation is rejected by pointer, Enter and Space (item guard owned by #517) |
| Focus | Entry to first/last item when opened; stable DOM focus; Escape handoff one submenu level at a time; no focus stealing after outside dismissal |
| Nested menus | Deep nested lists, exact parent-item return, LTR/RTL open/close keys and independent sibling sequences |
| Content composition | #526 divider and #527 group remain non-focusable; grouping order and menuitem sequence preserved |
| Visual | Icon/checkmark columns, density, wrapping, width/overflow, themes, forced colors, narrow viewport and RTL |
| Consumers | Root Menu, Button Dropdown/Split Button, ToolbarButton, Overflow, Dock, Drawing and nested submenu |
| Render modes | Chrome/Edge × WebAssembly/InteractiveServer; real pointer/keyboard events, AX-tree snapshots, JSON reports and screenshots with exact commit SHA |
| Migration | Any behavior/API change has a consumer migration note and preserved compatibility evidence; no stable package/release implied |

## 7. Existing evidence, consumer map and #462-specific test plan

| Existing asset | Verified coverage / limit | #462 use |
| --- | --- | --- |
| `tests/RegexSampleGeneratorTest/MenuRenderSemanticsTests.cs` | Five renderer tests cover Menu host disclosure attributes, caller attributes, accessible-name routing/fallback, original Menu public parameters and custom trigger content. They do not directly exercise MenuList keyboard behavior. | Add focused MenuList render/API tests for `role=menu`, accessible name precedence, inherited attributes, ChildContent and non-focusable group/divider content. |
| `scripts/quality/probe_v3_button_toggle_interactive_server.mjs` and `docs/v3/quality/BUTTON-MENU-KEYBOARD-SLICE.md` | Historical 208/208 browser assertions across Chrome/Edge × InteractiveServer/InteractiveWebAssembly covered the previous disabled-skipping sequence. The #462 task updates that expectation; the historical count is not evidence for the new disabled-item policy. | Reuse as the regression harness; the expected order now includes disabled entries, and the task probe asserts disabled Enter/Space non-activation while preserving unrelated Button trigger/focus checks. |
| `scripts/quality/probe_v3_component_lab.mjs` / `docs/v3/quality/COMPONENT-LAB-COVERAGE.json` | Existing representative 83/83 checks per mode (332 total across four browser/render-mode combinations) cover real Dropdown trigger Enter, hit-tested MenuItem pointer actions, Split Button primary/disclosure separation and disabled Split inertness. They do not cover list Arrow/typeahead or disabled MenuItem traversal. | Reuse to confirm real host activation and ensure one callback only; add list-navigation coverage in a dedicated #462 probe rather than inflating the Lab's existing scope. |
| `scripts/quality/probe_v3_menu_runtime.mjs` | Dedicated 38/38 root Menu checks for #461. | Retain as root lifecycle regression only; do not count it as MenuList navigation acceptance. |

**Verified runtime composition paths:** `Menus.razor` (Menu, MenuItemGroup/MenuDivider, Persian RTL); `Buttons.razor` (Button Dropdown/placements); `ButtonGroups.razor` (Split Button); `Toolbars.razor` (ToolbarButton Dropdown); `Overflow.razor`; `DockContainer.razor`; `DrawingCanvases.razor` (checked command rows); `EnumerableEditor.razor`; `ComponentLab.razor` plus `ComponentLabServerProbe.razor` (WASM/InteractiveServer host); and `CompatibilityProbe.razor` (nested submenu and disabled item fixture). `RegisteredPropertyTypeEditor.razor` contains only commented-out MenuList markup and is not an active consumer.

**Final merged #462 evidence:** the merged runtime matrix passed **304/304** across Chrome/Edge × InteractiveServer/WebAssembly; real consumers (Menu, Toolbar, TabList Overflow, DockContainer and DrawingCanvas) passed **96/96**; nested submenu viewport passed **60/60** with zero horizontal overflow at 320/390/1200 in LTR/RTL; shared Popover first-open + DropdownSelect placement passed **208/208**. Native Windows High Contrast White on Edge Production InteractiveServer passed **40/40**, and browser-emulated Forced Colors passed **40/40**. Exact-head hosted CI passed **14/14 workflows**. The earlier focused Button probe 152/152 remains a valid subfixture, not the complete compatibility matrix. Narrator/NVDA/VoiceOver spoken output remains unclaimed.

## 8. Implementation checkpoint and remaining acceptance

The source/API inventory and public boundary are complete: keep `ChildContent` as the only direct MenuList parameter; add no selection/orientation/density/keyboard parameters or new public token. The three Penpot boards are titled DESIGN ACCEPTED; design decisions are accepted under the maintainer's standing delegation for Fluent-based choices. This is not an independent third-party human designer signature or pixel-diff certification. Disabled traversal and activation ownership now align with the existing #517 APG recommendation. Typeahead normalization, the 700ms timeout/repeated-key behavior, single-engine ownership, DOM ordering and the concrete host/test matrix are specified above. Migration row M50 records the #428 behavior change and the 2.x compatibility boundary.

#462 is merged from `v3/issue-462-menulist-rebased` into `bluent-v3` by PR #611, merge commit `d68c3335449bc3fa793ee9c1ed28f0497bf6fe0f`, exact head `6d4a5a37a9712e6f95e56e1b2bed74187d984834`. Issue #462 is closed as completed on 2026-12-09. MenuList remains ChildContent-only; no selection/orientation/density/keyboard parameter or new public token is added. Three Penpot boards retain delegated DESIGN ACCEPTED status; this is not independent third-party designer sign-off or pixel-diff certification. Migration row M50 records the APG disabled-item behavior change and 2.x compatibility boundary.

The [final issue evidence ledger](../quality/evidence/issue-462/README.md) records: warning-as-error Release solution build (0 warnings/errors), full Release tests (498/498), focused Menu/MenuList renderer tests (5/5 and 4/4), Popover JS bundle (32/32), foundation compatibility (8/8), Chrome/Edge × InteractiveServer/WebAssembly (304/304), real consumer coverage (96/96), nested submenu viewport (60/60 with zero horizontal overflow), native Windows High Contrast White (40/40), and browser-emulated forced-colors (40/40). Exact-head hosted CI passed 14/14 workflows. Narrator/NVDA/VoiceOver spoken acceptance, independent designer sign-off and pixel-diff certification remain unclaimed. #517’s independent Checked visual-vs-checkbox API decision remains in that issue’s scope and does not expand the MenuList public API. Keep 2.x unchanged.

## 9. References

- [Issue #462 — MenuList](https://github.com/vrassouli/Bluent/issues/462)
- [Issue #461 — Menu](https://github.com/vrassouli/Bluent/issues/461)
- [Issue #517 — MenuItem](https://github.com/vrassouli/Bluent/issues/517)
- [Issue #526 — MenuDivider](https://github.com/vrassouli/Bluent/issues/526)
- [Issue #527 — MenuItemGroup](https://github.com/vrassouli/Bluent/issues/527)
- [WAI-ARIA APG — Menu and Menubar Pattern](https://www.w3.org/WAI/ARIA/apg/patterns/menubar/)
- [WAI-ARIA APG — Developing a Keyboard Interface](https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/)
- [Fluent 2 — Menu usage](https://fluent2.microsoft.design/components/web/react/core/menu/usage)
