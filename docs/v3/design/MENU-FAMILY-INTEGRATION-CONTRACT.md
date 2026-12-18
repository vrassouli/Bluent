# Menu family integration contract — #461 / #462 / #517

> **Status: ACTIVE COORDINATION · #461 Done · #462 In progress · #517 Backlog.**
>
> This document aligns three separately tracked component issues. It records the delegated design acceptance and active implementation checkpoint of #462 only; #517 retains its own independent design/API and Project #5 gates. The owning issues and actual Project #5 Status fields remain authoritative.

## 1. Goal and ownership

The Menu family is one user-facing composite with independently owned root, list, item, separator and group component contracts. They must behave as one keyboard/accessibility tree, while implementation and acceptance remain traceable to their owning issues.

| Owner | Component boundary | Owns | Must not absorb |
| --- | --- | --- | --- |
| [#461 Menu](https://github.com/vrassouli/Bluent/issues/461) | Root trigger and root surface | Existing Trigger, Items, Placement; root disclosure semantics; opening/closing the root surface; root Escape/focus-return and Tab exit; root accessible-name routing | MenuList sibling navigation, leaf/link/disabled item behavior, selection semantics, nested-item policy |
| [#462 MenuList](https://github.com/vrassouli/Bluent/issues/462) | One semantic menu container | role=menu and accessible name; child registration/order; list-level focus entry and sibling movement; Home/End, ArrowUp/ArrowDown, typeahead and list-level focus policy | Root trigger lifecycle; leaf activation contract; submenu activation/ownership |
| [#517 MenuItem](https://github.com/vrassouli/Bluent/issues/517) | One leaf, link, disabled entry, or submenu trigger | role=menuitem semantics; native link/leaf activation; disabled state; submenu trigger ARIA; open/close of its child submenu; item-level focus handoff and return | Root Menu lifecycle; sibling indexing/navigation policy; generic portal mechanics |
| [#526 MenuDivider](https://github.com/vrassouli/Bluent/issues/526) | Decorative separator | Visual separation and aria-hidden output | Menuitem semantics, focus and grouping |
| [#527 MenuItemGroup](https://github.com/vrassouli/Bluent/issues/527) | Structural command group | One named role=group wrapper with aria-labelledby pointing to the visible Title | Menuitem role, focus stop, selection, keyboard navigation or activation |
| Shared Popover | Generic detached-surface infrastructure | Portal registration/rendering; positioning/collision; open-surface stack/registry; transition timing; generic outside dismissal; focus lifecycle primitives; direction propagation; JS interop disposal | Menu-specific role/selection rules and the policy deciding which menu key moves to which item |

**Ownership rule:** an interaction can cross component boundaries, but its decision/policy has one owner. For example, #517 requests its submenu be opened; Popover performs portal/position/focus primitives; #462 remains responsible for sibling navigation within that submenu.

## 2. Source-backed starting point

The current source paths are:

- src/Bluent.UI/Components/MenuComponent/Menu.razor(.cs) — #461 root.
- src/Bluent.UI/Components/MenuListComponent/MenuList.razor(.cs) — #462 list.
- src/Bluent.UI/Components/MenuListComponent/MenuItem.razor(.cs) — #517 item.
- src/Bluent.UI/Components/MenuListComponent/MenuItemGroup.razor(.cs) — #527 structural group.
- src/Bluent.UI/Components/MenuListComponent/MenuDivider.cs — #526 visual separator.
- src/Bluent.UI/Components/PopoverComponent/ and src/Bluent.UI.Scripts/src/Popover/Popover.ts — shared portal/runtime.

The current direct component API observed in source is:

| Component | Current direct parameters / behavior |
| --- | --- |
| Menu | Trigger (required RenderFragment), Items (required RenderFragment), Placement (defaults to Bottom) |
| MenuList | ChildContent; internal child registration (Add / Remove) and icon/checkmark-column decisions |
| MenuItem | Title (required), OnClick, ChildContent, Icon, Checked, Data, Href; inherited host attributes and Tooltip contract |
| MenuDivider | No direct parameters; inherited host attributes and Tooltip contract |
| MenuItemGroup | Title (required, EditorRequired), ChildContent (optional); inherited host attributes and Tooltip contract |

Do not infer missing public members from the design proposal. Any API change must be source-backed, owned by the relevant issue, and accompanied by its own migration/evidence record.

## 3. Shared interaction contract — target behavior

The component-specific #462 source/API baseline and accepted list interaction contract are tracked in [MENULIST-DESIGN-AND-API-CONTRACT.md](MENULIST-DESIGN-AND-API-CONTRACT.md). #517 item/link/submenu API remains in [MENUITEM-DESIGN-AND-API-CONTRACT.md](MENUITEM-DESIGN-AND-API-CONTRACT.md) and its own Backlog gate. The following describes the family contract and preserves the ownership boundary.

### Root Menu (#461)

- The trigger is a disclosure for one root command menu. A managed Bluent Button exposes aria-haspopup=menu, a live aria-expanded value, and an aria-controls reference to its detached surface.
- Enter, Space, and ArrowDown open the root menu and focus its first navigable item; ArrowUp opens at its last navigable item. Under #462's v3 APG policy, aria-disabled items remain focusable in that sequence but cannot activate.
- Escape closes the active root menu and returns focus to the owning trigger only while the menu still owns focus. It must not steal focus after the user deliberately moved elsewhere.
- Tab and Shift+Tab dismiss the menu tree without trapping the browser's normal tab order.
- Outside pointer dismissal closes the surface without pulling focus back to the trigger.
- aria-label / aria-labelledby supplied to Menu names the existing MenuList. There must be exactly one semantic role=menu node in the root surface.

### MenuList (#462)

- Each MenuList owns exactly one role=menu container with a stable accessible name.
- It registers direct child MenuItems in rendered order and excludes nested submenu descendants from the parent sibling sequence.
- It owns list-level focus entry and sibling traversal. Home/End and ArrowUp/ArrowDown operate on that list only; wrap behavior and typeahead normalization must be documented and tested.
- The menu is a composite widget: do not make every item an independent sequential Tab stop. Focus moves within the composite using its agreed keyboard model.
- On opening a submenu, the parent list retains enough ownership/context to restore focus to the exact submenu trigger when the child surface is dismissed.

### MenuItem (#517)

- Leaf commands, links, disabled entries and submenu triggers must have an explicit, source-backed semantic/activation contract.
- A leaf activation invokes its callback or follows its link exactly once, then closes the owning menu surface as specified by the approved interaction model.
- A submenu trigger exposes a truthful aria-haspopup=menu, aria-expanded, and aria-controls relationship. Opening it transfers focus into the child MenuList; Escape or the direction-appropriate close key returns focus to the owning item when that item remains connected and enabled.
- Disabled items must never activate by pointer or keyboard. Their focusability/traversal policy must be explicitly decided in #517/#462 review (see current discrepancy below).
- Checked remains a visual indicator only until an explicit API/product decision defines whether an item is checkable, how its checked state changes, and which ARIA role/state applies. Do not infer menuitemcheckbox, menuitemradio, or aria-checked from the current bool Checked alone.

### Nested surfaces and RTL

- Opening a child submenu must preserve the parent surface and register the child as the active top surface.
- Escape closes only the currently active level; it returns focus to the parent submenu trigger. Repeated Escape may then close the parent level and eventually return to the root trigger.
- Horizontal submenu open/close keys mirror in RTL. The logical meaning must follow computed direction, including when a detached surface is portalled outside its original dir ancestor.
- Vertical sibling movement remains ArrowUp/ArrowDown; Home/End and typeahead apply to the currently focused MenuList, not the entire family.

## 4. Shared Popover contract

Popover is responsible for mechanics, not menu-specific navigation policy:

1. Register and render each detached surface once; associate it with the correct trigger and parent surface.
2. Maintain a logical open-surface registry/stack. This registry is the source of truth for disclosure state. CSS classes such as show/hidden are presentation/transition state only and may lag during a close animation.
3. Apply generic placement, collision, resize/scroll updates and direction propagation.
4. Provide conditional focus restoration to a connected, enabled owner only when the closing surface still owns focus.
5. Handle generic outside dismissal, transition cancellation/reopen races and disposal of listeners/observers/timers.
6. Serialize Blazor Server rebind/render acknowledgements without allowing a stale render or transient CSS class to reopen an already-closing disclosure.
7. Keep component-specific decisions (which item is next, whether a disabled item participates, whether Enter activates a leaf or submenu) in #462/#517 rather than growing a second policy engine inside Popover.

## 5. Current source/design boundaries and follow-up ownership

The following records the remaining boundary and follow-up ownership:

- **Menu keyboard dispatch remains in the shared Popover TypeScript runtime.** The #462 task has refactored the existing dispatcher to use the current direct `role=menuitem` sequence, NFC/locale-aware typeahead and the APG disabled-item focus policy without adding a parallel keyboard listener or a second navigation engine. Popover continues to own the shared event dispatch, portal, direction/language context, dismissal and focus/lifecycle mechanics; #462 owns the list decisions and #517 the item activation/ARIA contract.
- **Disabled navigation:** the task-branch sequence includes `aria-disabled=true` entries so they remain focusable in the composite; the #517 item implementation retains the hard non-activation guard. The #428 historical behavior that skipped disabled entries is deliberately updated in v3 only.
- **Checked semantics are unresolved:** the existing Checked boolean reserves/renders a visual check marker but provides no checkability discriminator or changed callback. Until #517 records an API/product decision, keep it visual and do not emit checked-item ARIA semantics.
- **Disclosure truth during close:** aria-expanded must follow the logical open-surface registry, not a lingering CSS show class. A surface can be visually transitioning closed while logically closed.

## 6. Required integration acceptance matrix

Run the full matrix on the exact accepted PR heads; local spot checks are not a substitute for hosted CI or separate component gates.

| Area | Root #461 | List #462 | Item #517 | Family integration |
| --- | --- | --- | --- | --- |
| Public API / CLR baseline | Existing API preserved | Full source inventory | Full source inventory and migration decision | No accidental public API drift |
| Semantic roles / names | Managed trigger disclosure; one named root menu | One named role=menu per list | Correct leaf/link/disabled/submenu role and ARIA | Nested tree has no duplicate/contradictory roles |
| Keyboard | Root Enter/Space/ArrowDown/ArrowUp; Escape; Tab exit | ArrowUp/Down; Home/End; typeahead; visible menuitem descendant order | Activation, disabled non-activation, submenu open/close | Deep nesting and direction-aware return |
| Focus | Root entry, conditional Escape restore, no focus stealing | First/last entry and sibling traversal | Child entry and exact parent-item return | Escape unwinds one level at a time |
| Direction / layout | Root logical placement | List reflow/overflow and RTL | Chevron and submenu placement/key mirroring | LTR and Persian RTL across nested levels |
| Dismissal / lifecycle | Outside pointer, trigger unmount, disposal | Dynamic item add/remove | Item/submenu disposal and callbacks | Rapid open/close/reopen and Server rebind races |
| Themes / responsive | Light, Dark, brand, forced colors, narrow viewport | List density/overflow states supported by source | Item states, disabled/checked visuals | Chrome/Edge × WASM/InteractiveServer plus documented native OS/AT gates |

Every browser run must preserve JSON reports and screenshots, distinguish WebAssembly from published InteractiveServer, and record exact commit SHA. Browser-emulated forced colors must not be presented as native Windows Contrast Themes; AX snapshots must not be presented as spoken screen-reader approval.

## 7. Issue sequencing and gates

Current GitHub workflow state (2026-12-07):

- #461 — **Done for its issue scope**; PR #601 merged into `bluent-v3` on 2026-12-07. It remains unreleased with the overall v3 integration.
- #462 — **In progress** after delegated design acceptance and implementation start under the maintainer's standing Fluent-design delegation. Three editable Penpot boards are in the owned Bluent v3 Design System file, page `15 · Bluent native control drafts` (`07c521b9-e441-80bd-8008-c4d95657c458`): anatomy/API `6b3b1721-c479-8045-8009-0f0804fbaed7`, visual states `6b3b1721-c479-8045-8009-0f083fe9f268`, keyboard/accessibility/RTL `6b3b1721-c479-8045-8009-0f085ae34f89`. Decisions: one list navigation owner, APG disabled-item focusability with #517 non-activation, NFC/locale-aware typeahead with Persian Yeh/Kaf alias normalization, preserved 700ms buffer and repeated-key cycling. Implementation and focused Chrome runtime evidence are recorded in the issue evidence ledger; broader browser/consumer coverage, native OS contrast, spoken AT and pixel-diff parity remain unverified and are not claimed.
- #517 — **Backlog**; complete its own design/API review, including the Checked and disabled-focus decisions, before implementation readiness. Do not start its implementation branch while it remains Backlog.

The coordination document records but does not mutate issue status. Each component gets an isolated v3/issue-<number>-<topic> branch and a PR targeting bluent-v3. The family is integrated only after the individual component acceptance gates and the cross-family matrix pass. No merge to Dev/main, stable package publication, or release is authorized by this contract.

## MenuItemGroup (#527) structural contract

- Each MenuItemGroup renders one `role="group"` wrapper labelled by its visible Title through `aria-labelledby`; the wrapper has no tabindex, event handler, menuitem role or independent selection/disabled state.
- MenuList keyboard navigation includes MenuItemGroup descendants in the same parent sequence and rendered DOM order. The group heading is never a focus stop. Nested submenu items remain excluded by the nearest-menu boundary.
- Preserve the two direct parameters only: required Title and optional ChildContent. Preserve inherited Id/Class/Style/AdditionalAttributes/Tooltip. Filter conflicting role/name/hidden/tabindex and interactive root attributes; pass safe data, direction, language and supplementary ARIA attributes.
- See the [MenuItemGroup design/API contract](MENUITEMGROUP-DESIGN-AND-API-CONTRACT.md), [canonical component reference](../components/menu-item-group.md) and [migration M100](MIGRATION-IMPACT-LEDGER.md).

## 9. References

- [Issue #461 — Menu](https://github.com/vrassouli/Bluent/issues/461)
- [Issue #462 — MenuList](https://github.com/vrassouli/Bluent/issues/462)
- [Issue #517 — MenuItem](https://github.com/vrassouli/Bluent/issues/517)
- [WAI-ARIA APG Menu and Menubar Pattern](https://www.w3.org/WAI/ARIA/apg/patterns/menubar/)
- [Fluent 2 Menu usage](https://fluent2.microsoft.design/components/web/react/core/menu/usage)
- [Fluent UI Web Components Storybook](https://storybooks.fluentui.dev/web-components/)
