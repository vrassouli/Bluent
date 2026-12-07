# MenuItem (#517) — design and API contract

> **Status: DRAFT · source inventory complete · design/API decisions pending.**
>
> This document records the current MenuItem source contract and the decisions required before implementation. It is not approval to implement #517, add public parameters, change Project #5, or promote the issue from Backlog. The current source inventory is verified; proposed semantics are marked as proposals.

## 1. Purpose and ownership

MenuItem represents one command entry inside a MenuList. It can act as a leaf command, a link, or a submenu trigger. Its item-level semantics must remain consistent across root Menu, Button dropdowns, toolbar/overflow contexts and nested menus.

| Owner | Owns | Does not own |
| --- | --- | --- |
| [#461 Menu](https://github.com/vrassouli/Bluent/issues/461) | Root trigger and root surface lifecycle, root accessible name, root placement and root focus return | Item activation, disabled behavior, checked semantics, submenu item state |
| [#462 MenuList](https://github.com/vrassouli/Bluent/issues/462) | One role=menu list, direct-child order, focus entry and sibling keyboard navigation, Home/End/typeahead | Leaf activation, link navigation, disabled activation guard, individual submenu trigger lifecycle |
| **#517 MenuItem** | One leaf/link/submenu entry; item role/name/state; click/keyboard activation; disabled non-activation; submenu trigger disclosure semantics; child-surface focus handoff and return | Parent list ordering and sibling navigation; root Menu lifecycle; generic Popover portal mechanics |
| Shared Popover | Detached submenu surface registration, positioning, transitions, stack and generic dismissal/focus primitives | Item-specific navigation policy, checked-state meaning, or which sibling receives focus |
| [#526 MenuDivider](https://github.com/vrassouli/Bluent/issues/526) / [#527 MenuItemGroup](https://github.com/vrassouli/Bluent/issues/527) | Separator and group heading/container semantics | MenuItem item role and activation behavior |

Policy has one owner even when implementation crosses components. #462 decides which item is next; #517 decides whether the focused item activates or opens a child submenu; Popover supplies reusable surface/focus mechanics.

## 2. Source/API inventory — verified current state

### 2.1 Direct public parameters

Source:

- src/Bluent.UI/Components/MenuListComponent/MenuItem.razor
- src/Bluent.UI/Components/MenuListComponent/MenuItem.razor.cs

The component directly declares:

| Parameter | Type | Current default / behavior |
| --- | --- | --- |
| Title | string | Required (EditorRequired); rendered as visible .title text |
| OnClick | EventCallback | Optional leaf-command callback |
| ChildContent | RenderFragment? | Null means leaf/link; non-null means a submenu surface |
| Icon | IconDefinition? | Optional decorative icon; rendered with aria-hidden=true |
| Checked | bool | Defaults false; reserves a checkmark column at MenuList level and renders a check icon/placeholder when that column exists |
| Data | object? | Optional metadata slot; the MenuItem source does not read it internally. Existing Tab overflow code forwards its Data object to a generated MenuItem. |
| Href | string? | Non-empty means link mode; an enabled item renders an anchor with href |

Inherited public members come from BluentComponentBase / BluentUiComponentBase:

- Id, Class, Style, AdditionalAttributes;
- Tooltip, TooltipContent, TooltipPlacement, TooltipAppearance, DisplayTooltipArrow.

IsDisabled is not a public MenuItem parameter. It is derived from AdditionalAttributes["disabled"] when the stored value is the Boolean true. Existing usage therefore expresses disabled state as a boolean HTML attribute (disabled), not a new Disabled parameter.

Do not document a direct Disabled, CheckedChanged, SelectionMode, Checkable, SubmenuPlacement, or keyboard callback parameter as current API. No API additions are authorized by this draft.

### 2.2 Leaf and link rendering

When ChildContent is null, the current component:

- renders an a element only when Href is non-empty and the item is not disabled;
- otherwise renders a div;
- forwards Href only for an enabled link;
- emits role=menuitem and tabindex=-1;
- emits aria-disabled=true for a disabled leaf/link;
- wires onclick to ClickHandler and onkeydown to HandleKeyDown;
- renders Title as visible text;
- marks the checkmark/icon visuals as aria-hidden.

The base disabled check prevents activation in both HandleKeyDown and ClickHandler. For a leaf item, HandleKeyDown does not activate directly; the shared Popover menu keyboard controller currently synthesizes the click for Enter/Space. ClickHandler closes the cascading parent Popover before invoking OnClick, so the consumer callback may safely rerender/remove the menu content in InteractiveWebAssembly.

### 2.3 Submenu rendering

When ChildContent is non-null, the component currently renders a nested Popover:

- TriggerEvents="mouseenter";
- DisplayArrow=false;
- Placement=Placement.RightStart;
- KeepSurface=true;
- the visible trigger is a div with role=menuitem, tabindex=-1, aria-haspopup=menu, aria-expanded=false and aria-controls="{Id}_surface";
- a chevron is rendered as decorative (aria-hidden=true);
- ChildContent is rendered inside the Popover surface.

OnAfterRender(firstRender) calls _subMenuPopover.SetTrigger(this) for a submenu. HandleKeyDown and ClickHandler call _subMenuPopover.Show() for a non-disabled submenu trigger. The shared Popover controller additionally handles the direction-aware horizontal open key, then waits for the child surface and moves focus to the child list.

The submenu trigger branch currently does **not** emit aria-disabled=true when the inherited disabled flag is true, even though its click/keyboard handlers return early and the disabled CSS class is added. Its Popover still has a mouseenter trigger configured. This is a source-backed gap to resolve in #517: visual disabled styling and guarded click callbacks alone do not prove that pointer hover, the accessibility tree, or keyboard submenu opening are disabled.

### 2.4 Current activation and keyboard ownership

- The item owns the semantic action (leaf callback/link versus submenu open).
- The parent MenuList/Popover controller currently owns sibling navigation and sends Enter/Space to leaf entries through .click().
- The item's own HandleKeyDown opens a submenu for Enter or Space; the shared controller also recognizes the submenu trigger and opens/focuses the child. These two paths must be tested together to prove there is only one submenu open request and one focus handoff.
- For a leaf, ClickHandler closes the parent Popover and invokes OnClick. The shared keyboard controller also closes the active menu surface after its synthesized click. Both close paths must be idempotent; activation must remain exactly once.
- For a link, the actual rendered element is an anchor. Native navigation and the optional OnClick callback need an explicit exactly-once contract, including disabled-link behavior.
- For a submenu trigger, pointer mouseenter, pointer click, Enter/Space, and the direction-aware horizontal open key can all request opening. The open operation and focus handoff must be idempotent.

### 2.5 Data and Checked semantics

Data is a public metadata property but has no internal MenuItem behavior in the current component source. Tab forwards its data to overflow-generated MenuItems while also supplying a callback that selects the tab. Preserve this bridge unless a separately reviewed migration changes it.

Checked is currently a visual Boolean only:

- it causes MenuList to reserve a checkmark column if any registered item is checked;
- checked items render a decorative check icon;
- unchecked items render an empty decorative placeholder when the column is reserved;
- no aria-checked is authored;
- the role remains menuitem;
- there is no CheckedChanged callback, explicit checkability discriminator, or radio-group identity.

Do not infer menuitemcheckbox, menuitemradio, aria-checked, or a click-to-toggle contract from Checked=true. A selected/checked-looking command can remain a regular menuitem with a visual check indicator. True checkable/radio command semantics require a separate API/product decision.

## 3. Proposed item semantic contract — pending review

### 3.1 Leaf command

- Use role=menuitem with a name derived from the visible Title.
- Decorative icon/checkmark/chevron content stays out of the accessible name.
- Enter and Space activate the focused leaf exactly once.
- After activation, close the owning menu surface according to the agreed model, then invoke OnClick once. Consumer rerender/removal must not race the close interop.
- Do not let both MenuList's keyboard dispatcher and MenuItem's own key handler execute the same action.

### 3.2 Link

- An enabled item with Href should retain native anchor navigation while remaining a menu entry (role=menuitem and the agreed composite tabindex).
- When disabled, it must not render an active anchor/href, must expose aria-disabled=true, and must not navigate by pointer or keyboard.
- If both Href and OnClick are supplied, specify whether the callback runs before navigation, whether it can cancel navigation, and how exactly-once behavior is guaranteed. Do not silently suppress or double-fire either path.

### 3.3 Disabled item — joint decision with #462

The recommended shared convention is the WAI-ARIA APG menu pattern:

- disabled menu items may receive focus within the composite menu;
- disabled entries must never activate by pointer or keyboard;
- they expose aria-disabled=true on both leaf and submenu-trigger branches;
- they are visually disabled and cannot open a submenu through hover, click, Enter, Space, or horizontal submenu navigation.

The current Popover.getEnabledMenuItems() excludes aria-disabled=true entries from navigation, while this proposed #517 contract recommends that #462 keep them in the list's focus sequence. #462 owns inclusion in arrow/typeahead traversal; #517 owns the correct item ARIA and hard non-activation guard. The two issue owners must agree before either implementation is marked Ready.

### 3.4 Submenu trigger and child surface

- A submenu trigger remains one role=menuitem in the parent list.
- It exposes aria-haspopup=menu, truthful aria-expanded, and aria-controls pointing to the actual child surface.
- Disabled submenu triggers expose aria-disabled=true and must not open from any input modality.
- The submenu child content must contain exactly one child MenuList / role=menu container; the detached Popover surface itself must not introduce a second nested menu role.
- Opening a child submenu moves focus into the child list. Escape closes only the active child surface and restores focus to the exact owning submenu trigger when it remains connected and enabled.
- Horizontal submenu open/close keys mirror in RTL. The logical meaning must follow computed direction even when the child surface is portalled.
- Repeated open/close requests from hover, click, keyboard or rerender must not duplicate surfaces or produce stale aria-expanded/aria-controls.

### 3.5 Checked and selection — separate product/API decision

The current visual Checked property should remain visually compatible until a distinct decision is made. The #517 design/API review must choose one of:

1. keep Checked as a read-only visual marker on a normal menuitem;
2. define a checkable item contract with explicit role/state and a controlled change callback;
3. define a radio-item contract with explicit group identity, selected state and mutual exclusion.

Do not overload the same Boolean to represent all three. If checkable/radio semantics are approved, provide distinct, source-backed parameters and acceptance tests; do not make a breaking reinterpretation of current consumers that use Checked only for a visual checkmark.

## 4. Design and visual review checklist

Current stylesheet: src/Bluent.UI/Styles/Components/_menu-list.scss.

Source-backed current visual behavior includes a minimum item height of 32px, menu-list width range 128–300px, item max width 290px, left/right title padding of 2px, icon width 20px, checkmark width 16px, and a 20px submenu chevron. Neutral foreground/background roles are used; hover/pressed states use NeutralBackground1Hover/Pressed and NeutralForeground2Hover/Pressed; disabled text/icon use NeutralForegroundDisabled. RTL rotates the submenu chevron by 180 degrees.

These are observed current styles, not sign-off on a Fluent 2 redesign. Figma review should cover:

- leaf command, link, disabled leaf, submenu trigger and disabled submenu trigger;
- regular, hover, pressed, visible focus, disabled, checked-visual and long-title states;
- icons, filled icons, checkmark/placeholder columns, title alignment and chevron spacing;
- tooltip behavior, high-density menus, narrow viewports, max-width/wrapping and overflow;
- nested surface offsets and z-order;
- LTR/Persian RTL chevron and horizontal keyboard mapping;
- Light, Dark, brand, forced-colors and contrast treatment.

Figma design and visual parity review are **not complete**. No design-owner sign-off is claimed by this document.

## 5. Required acceptance matrix for #517

| Area | Required evidence |
| --- | --- |
| Public API | Exact parameter/type/default inventory; no accidental public API drift; inherited base members documented |
| Leaf semantics | Visible Title accessible name; role=menuitem; one activation for pointer, Enter and Space |
| Link semantics | Native anchor navigation; role/name/tabindex; optional callback behavior exactly specified; disabled links never navigate |
| Disabled semantics | aria-disabled=true on leaf and submenu; no pointer/key/hover activation; focus participation agreed with #462 |
| Submenu | One child MenuList semantic role; correct aria-haspopup, expanded/controls; single open; focus handoff and exact return |
| RTL | Logical open/close horizontal keys, chevron orientation and detached surface placement in Persian RTL |
| Checked | Approved visual/checkable/radio decision; no inferred aria-checked before API decision |
| Data | Current Tab overflow metadata bridge preserved and documented |
| Attributes / Tooltip | Id, Class, Style, AdditionalAttributes and inherited Tooltip behavior preserved; structural ARIA cannot be contradicted |
| Consumers | Root Menu, Button Dropdown/Split Button, ToolbarButton/Overflow, TabList overflow and nested submenu |
| Render modes | Chrome/Edge × WebAssembly/InteractiveServer; real pointer/keyboard, AX-tree, callback count, screenshots and exact SHA |
| Migration | Any parameter/semantic change has a consumer migration note and acceptance evidence; no stable package/release implied |

## 6. Readiness gates and open decisions

Before #517 can move from Backlog to Ready:

1. Confirm this source/API inventory and decide whether Data is a supported metadata extension or legacy passthrough.
2. Review the leaf/link/submenu/disabled states in Figma; the visual disabled submenu trigger needs an explicit representation.
3. Jointly agree disabled-item focusability with #462 (recommended APG behavior: focusable but not activatable).
4. Decide whether Checked remains visual-only or gains a separate checkable/radio contract. Do not infer this from current markup.
5. Define exactly-once activation for leaf commands, links and submenu triggers across pointer, Enter, Space and horizontal submenu keys.
6. Fix and test disabled submenu behavior including mouseenter; aria-disabled must be consistent across both render branches.
7. Confirm submenu child content ownership and whether one child MenuList is required.
8. Establish consumer migration and cross-renderer acceptance evidence before any source change.

Current workflow state: #517 remains **Backlog**. This document does not create an implementation branch, change source files, add public parameters, change Project #5 Status, or authorize #517 implementation.

## 7. References

- [Issue #517 — MenuItem](https://github.com/vrassouli/Bluent/issues/517)
- [Issue #461 — Menu](https://github.com/vrassouli/Bluent/issues/461)
- [Issue #462 — MenuList](https://github.com/vrassouli/Bluent/issues/462)
- [WAI-ARIA APG — Menu and Menubar Pattern](https://www.w3.org/WAI/ARIA/apg/patterns/menubar/)
- [WAI-ARIA APG — Developing a Keyboard Interface](https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/)
- [Fluent 2 — Menu usage](https://fluent2.microsoft.design/components/web/react/core/menu/usage)
