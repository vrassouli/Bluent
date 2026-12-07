# MenuList (#462) — design and API contract

> **Status: DRAFT · source inventory complete · design/API decisions pending.**
>
> This is a readiness and coordination artifact, not approval to implement #462 or change Project #5. The issue remains **Backlog** until its own design, API, dependency, and acceptance gates have been reviewed. The current source/API descriptions below are verified observations; all proposed behavior is explicitly marked as a proposal.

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

The existing API is intentionally small. An API expansion is **not** authorized by this draft. In particular, do not add Items, ActiveIndex, Orientation, SelectionMode, or new keyboard callbacks merely because they appear in design alternatives.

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
- performs item activation through the current MenuItem DOM/callback contract;
- coordinates nested submenu keys, outside/Tab dismissal and Escape through the shared Popover stack.

This proves there is a working starting point, but it does **not** mean Popover should permanently own list navigation. The target ownership in this draft moves list policy to #462 and leaves Popover with generic interaction primitives. The migration must avoid having two simultaneous navigation engines.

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

## 4. Proposed interaction contract — pending joint review

The following is a proposed target to review with #517 and the Bluent design owner. It is not yet a maintainer-approved behavior decision.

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
| Printable character | Move to the next item whose accessible text begins with the accumulated typeahead string; define normalization and timeout in implementation tests |
| Tab / Shift+Tab | Do not move among items; dismiss the open menu tree and allow normal browser tab order to continue |
| Escape | List does not independently close the root; Popover closes the active surface level and restores focus to its invoker |
| Enter / Space | Delegate activation to the focused MenuItem contract (#517); MenuList must not activate a leaf itself and then allow a second activation path |

The current item pattern uses DOM focus on tabindex="-1" entries. The preferred migration is to retain a single coherent focus model and keep visual focus aligned with the accessibility tree. Whether keyboard handling lives in a MenuList-owned controller or is dispatched through a generic Popover primitive is an implementation design choice; the policy itself must belong to #462.

The sequence must be formed from the current list's own menuitem descendants in rendered order. It must exclude any descendant whose nearest role="menu" is a nested submenu. Hidden, removed, inert, or otherwise unavailable entries must not receive focus.

### 4.3 Disabled entries — joint decision required

There is a verified mismatch to resolve before implementation:

- Current Popover.getEnabledMenuItems() excludes aria-disabled="true" from arrow-key navigation.
- The current #517 proposal says disabled menu items remain keyboard-focusable but cannot activate.
- The WAI-ARIA APG Menu and Menubar Pattern says disabled menu items are focusable but cannot be activated.

**Recommended proposal:** follow the APG convention: disabled menu items participate in arrow navigation and typeahead, expose aria-disabled="true", and must never activate by pointer or keyboard. The disabled/non-activation behavior belongs to #517; inclusion in the list's navigation sequence belongs to #462. Record an explicit, jointly reviewed divergence if Bluent elects to skip disabled entries instead.

No implementation should silently choose one rule while #462 and #517 disagree.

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

These are current values/behaviors, not approved new Fluent token decisions. The #462 Figma/design review should inspect:

- list and item alignment when some entries have icons and others do not;
- checkmark column and mixed checked/unchecked rows;
- group heading and divider spacing;
- disabled focus/hover contrast and visible focus indication;
- long labels, wrapping, max width, clipping and narrow viewports;
- overflow consumers and detached surface scroll behavior;
- nested submenu offsets, placement and RTL chevron direction;
- Light, Dark, brand, forced-colors and high-contrast behavior.

The Figma design artifact and parity review are **not complete**. No design-owner sign-off is claimed by this document.

## 6. Required acceptance matrix for #462

| Area | Required evidence |
| --- | --- |
| API baseline | Exact public parameter inventory; no accidental public API drift; inherited base parameters documented |
| Semantic role/name | Exactly one named role="menu" per list; nested list has its own role/name; no duplicate role from the detached surface |
| Child registration/order | Dynamic add/remove/reorder; list sequence matches rendered order; nested submenu descendants excluded |
| Keyboard | ArrowUp/Down wrap; Home/End; typeahead including repeated characters and non-ASCII labels; documented Tab/Shift+Tab exit |
| Disabled | Focus traversal policy agreed with #517; disabled activation rejected by mouse, Enter and Space |
| Focus | Entry to first/last item when opened; stable DOM focus; Escape handoff one submenu level at a time; no focus stealing after outside dismissal |
| Nested menus | Deep nested lists, exact parent-item return, LTR/RTL open/close keys and independent sibling sequences |
| Content composition | #526 divider and #527 group remain non-focusable; grouping order and menuitem sequence preserved |
| Visual | Icon/checkmark columns, density, wrapping, width/overflow, themes, forced colors, narrow viewport and RTL |
| Consumers | Root Menu, Button Dropdown/Split Button, ToolbarButton, Overflow, Dock, Drawing and nested submenu |
| Render modes | Chrome/Edge × WebAssembly/InteractiveServer; real pointer/keyboard events, AX-tree snapshots, JSON reports and screenshots with exact commit SHA |
| Migration | Any behavior/API change has a consumer migration note and preserved compatibility evidence; no stable package/release implied |

## 7. Readiness gates and open decisions

Before #462 can move from Backlog to Ready:

1. Confirm this source/API inventory with the issue owner and record the accepted public API baseline.
2. Review a Figma design for list anatomy, item columns, focus, disabled/hover/pressed states, grouping, overflow, nested submenu and RTL.
3. Jointly settle disabled-item focusability with #517.
4. Confirm whether typeahead normalization and wrapping behavior match the desired Bluent command-menu model.
5. Choose the focus/navigation implementation boundary without duplicating keyboard policy in Popover, MenuList and MenuItem.
6. Establish test ownership and fixtures for the existing consumer matrix.
7. Record migration and compatibility impact before authorizing a source change.

Current workflow state: #462 remains **Backlog**. This document does not create an implementation branch, change source files, add public parameters, change Project #5 Status, or authorize #517 implementation.

## 8. References

- [Issue #462 — MenuList](https://github.com/vrassouli/Bluent/issues/462)
- [Issue #461 — Menu](https://github.com/vrassouli/Bluent/issues/461)
- [Issue #517 — MenuItem](https://github.com/vrassouli/Bluent/issues/517)
- [Issue #526 — MenuDivider](https://github.com/vrassouli/Bluent/issues/526)
- [Issue #527 — MenuItemGroup](https://github.com/vrassouli/Bluent/issues/527)
- [WAI-ARIA APG — Menu and Menubar Pattern](https://www.w3.org/WAI/ARIA/apg/patterns/menubar/)
- [WAI-ARIA APG — Developing a Keyboard Interface](https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/)
- [Fluent 2 — Menu usage](https://fluent2.microsoft.design/components/web/react/core/menu/usage)
