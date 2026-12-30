# MenuList — Bluent v3 implementation reference (#462)

> **Merged into `bluent-v3` by PR #611 on 2026-12-09 · unreleased.** This reference describes the merged v3 MenuList implementation; it does not replace the released 2.x [Menu reference](../../components/menu.md) and does not imply a stable v3 NuGet release.

## Purpose and composition

`MenuList` is the semantic command-list container used by Bluent menus. It renders one `role="menu"` element and cascades itself to its `MenuItem` children. Use the root [`Menu`](menu.md) component for trigger, surface and dismissal behavior; MenuList owns the list name and the sibling navigation sequence.

```razor
@using Bluent.UI.Components

<Menu aria-label="File commands">
    <Trigger>
        <Button Text="File" />
    </Trigger>
    <Items>
        <MenuItem Title="Open" OnClick="OpenFile" />
        <MenuItem Title="Save" OnClick="SaveFile" />
        <MenuItem Title="Delete" disabled />
    </Items>
</Menu>
```

The example uses the existing Menu composition contract; it does not introduce a new MenuList collection API.

## Public API

Package: `Bluent.UI` · Namespace: `Bluent.UI.Components`.

The only direct public `MenuList` parameter is:

| Parameter | Type | Default / behavior |
| --- | --- | --- |
| `ChildContent` | `RenderFragment?` | Optional child content; consumers compose existing menu content components. |

Inherited members remain available from `BluentUiComponentBase`: `Id`, `Class`, `Style`, `AdditionalAttributes`, and Tooltip members (`Tooltip`, `TooltipContent`, `TooltipPlacement`, `TooltipAppearance`, `DisplayTooltipArrow`). There is no `Items`, `ActiveIndex`, `Orientation`, `SelectionMode`, density, size, or keyboard callback parameter.

Caller attributes `role`, `id`, `class`, and `style` cannot override the component-owned semantic role and explicitly rendered identity/styling. Other attributes are forwarded. `aria-labelledby` takes precedence over `aria-label`; when neither is supplied the component uses `aria-label="Menu"`. The outer Popover surface is not given a second menu role.

## Keyboard and focus behavior

The active MenuList navigates its visible `role="menuitem"` descendants in current rendered DOM order when their nearest `role="menu"` ancestor is this list. Structural `MenuItemGroup` wrappers do not split or reorder this sequence and are not focus stops. Nested submenu items are excluded from the parent sequence. Hidden, inert, `display:none`, and non-visible entries are excluded. The sequence is read from the live DOM rather than the private layout registry, so item registration order is not treated as the keyboard order.

| Key | Behavior |
| --- | --- |
| ArrowDown / ArrowUp | Move to the next/previous item and wrap at either end. |
| Home / End | Move to the first/last item in this list. |
| Printable character | Move to the next item whose accessible label starts with the normalized input. |
| Tab / Shift+Tab | Dismiss through the shared Popover lifecycle and continue native tab navigation; no focus trap is introduced. |
| Escape | Close the active surface level through Popover and restore focus to its invoker when the surface still owns focus. |
| Enter / Space | Delegate activation to the MenuItem contract; MenuList does not activate a leaf itself. |

Disabled menu items remain in Arrow and typeahead traversal with `aria-disabled="true"`; they must never activate by pointer, Enter, Space, or submenu-open input. List navigation owns their inclusion; the item-level guard belongs to [MenuItem #517](https://github.com/vrassouli/Bluent/issues/517). This is an intentional v3 keyboard-sequence difference from the older skip-disabled baseline. The 2.x behavior and package remain unchanged.

### Typeahead and language

Typeahead preserves the existing 700ms input buffer and repeated-character cycling. Input and accessible labels are normalized to Unicode NFC, then locale-lowercased using the nearest `lang` context (falling back to `document.documentElement.lang`). In `fa` locale only, Arabic Yeh (`ي`) and Arabic Kaf (`ك`) are treated as their Persian equivalents (`ی`, `ک`). Diacritics are preserved; broad NFKC folding and transliteration are not applied. Matching uses the item's `aria-labelledby`, then `aria-label`, then the visible `.title` label, not decorative icon/check/chevron text.

A detached menu surface copies the nearest scoped `lang` from its trigger context while open, unless the surface already declares its own language. The shared Popover owner observes relevant `dir`/`lang` context changes and restores the original surface language on close/disposal.

## Interactive example

The runnable WebAssembly showcase is available at [`/components/menus#menulist-keyboard-showcase`](../../../src/Bluent.UI.Demo.Pages/Pages/Components/Menus.razor). It demonstrates a named command list, a disabled item that remains focusable but cannot activate, a separately named nested MenuList, and a live result region for leaf-command activation. The page also retains the [MenuDivider](menu-divider.md) and [MenuItemGroup](menu-item-group.md) composition examples.

The showcase was manually exercised in Chrome 158 on the Debug WebAssembly demo host at desktop (1200 × 757) and narrow (390 × 844) viewports. Pointer and keyboard checks covered disabled-item non-activation, Home/ArrowDown focus, typeahead, Enter activation, nested-menu naming/opening, and Escape focus restoration. The root menu and nested submenu remain within 320px, 390px and 1200px viewports in LTR and RTL. The nested submenu viewport matrix passed 60/60 assertions with 0px horizontal overflow on the merged #462 head; see the [#462 evidence ledger](../quality/evidence/issue-462/README.md). This smoke is not native Windows Contrast Themes, spoken assistive technology or pixel-diff evidence.

## Visual behavior and RTL

The existing source layout is retained: vertical list, 2px row gap, 128–300px list width; MenuItem max-width 290px, min-height 32px and 4px content gap; 16px check column and 20px icon slot. Icon/checkmark columns are reserved list-wide when any child needs them. These are current implementation measurements, not public density or size variants.

Keyboard focus uses a 2px `:focus-visible` outline with the existing Button focus-ring host variable and theme fallbacks. Browser `forced-colors: active` uses the system `Highlight` outline. RTL placement, submenu direction and language context are coordinated by the shared Popover portal; no second positioning, overlay or event registry is added.

## Ownership boundaries

- [Menu #461](https://github.com/vrassouli/Bluent/issues/461) owns root trigger disclosure, root open/close, root placement and lifecycle.
- **MenuList #462** owns the semantic list name and ordered visible menuitem descendant sequence. Group wrappers are transparent to navigation; the nearest-menu boundary excludes nested submenu descendants.
- [MenuItem #517](https://github.com/vrassouli/Bluent/issues/517) owns item ARIA, activation/non-activation, link behavior and submenu trigger state/handoff. Its accepted API contract preserves `Title`, `OnClick`, `ChildContent`, `Icon`, `Checked`, `Data` and `Href`; `Checked` remains visual-only and `Data` remains metadata passthrough. Implementation is in progress on `v3/issue-517-menuitem`.
- Popover owns detached surfaces, placement/collision, open-surface stack, generic dismissal, shared focus/lifecycle mechanics and interop disposal.
- [MenuDivider #526](menu-divider.md) owns decorative separator semantics. [MenuItemGroup #527](menu-item-group.md) owns a named `role="group"` wrapper labelled by its visible Title. Neither wrapper is a menuitem or focus target; grouped MenuItems remain in the parent MenuList sequence.

`MenuItem.Checked` is accepted as a visual checkmark marker only. It does not create checkbox/radio semantics or `aria-checked`; any checkable/radio API requires a separate product decision. See the [MenuItem #517 contract](../design/MENUITEM-DESIGN-AND-API-CONTRACT.md).

## Design, migration and verification

The delegated design decision is recorded in the [MenuList design/API contract](../design/MENULIST-DESIGN-AND-API-CONTRACT.md). The separately owned [MenuItemGroup design/API contract](../design/MENUITEMGROUP-DESIGN-AND-API-CONTRACT.md) records the named-group and keyboard-sequence boundary; its editable engineering boards are on Penpot page 119. Editable Penpot boards are in the owned **Bluent v3 Design System** file, page **15 · Bluent native control drafts**: anatomy/API `6b3b1721-c479-8045-8009-0f0804fbaed7`, visual states/composition `6b3b1721-c479-8045-8009-0f083fe9f268`, keyboard/accessibility/RTL `6b3b1721-c479-8045-8009-0f085ae34f89`. All three boards are labelled **DESIGN ACCEPTED** under the maintainer's standing delegation; this is not third-party human sign-off or pixel-diff certification.

Migration impact for MenuList is recorded in [M50](../design/MIGRATION-IMPACT-LEDGER.md); MenuItemGroup has a separate additive entry in [M100](../design/MIGRATION-IMPACT-LEDGER.md). No direct public CLR parameter change is intended. The intentional v3 behavior change is that disabled menu items participate in navigation but cannot activate. The released 2.x contract remains authoritative for released packages.

The final rebased #462 evidence is recorded in the [#462 evidence ledger](../quality/evidence/issue-462/README.md): Chrome/Edge × InteractiveServer/WebAssembly MenuList runtime **304/304**; real Menu/Toolbar/TabList Overflow/Dock/Drawing consumers **96/96**; nested submenu viewport **60/60** with **0px** horizontal overflow at 320/390/1200 in both LTR and RTL; shared Popover first-open + DropdownSelect placement **208/208**. Native Windows High Contrast White on Edge Production InteractiveServer passed **40/40**; browser-emulated Forced Colors passed **40/40**. Exact-head hosted CI on `6d4a5a37a9712e6f95e56e1b2bed74187d984834` passed **14/14 workflows**. PR #611 merged to `bluent-v3`; Issue #462 is closed. Narrator/NVDA/VoiceOver spoken output, independent human designer sign-off and pixel-diff certification are not claimed.
