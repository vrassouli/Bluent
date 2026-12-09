# TabList — Fluent 2 design and API contract (#465)

> **Engineering proposal · 2026-12-09 · Not yet product-approved.** Source of truth for the isolated v3 task branch, not an instruction to change released 2.x behavior.

## 1. Ownership and files

- Issue: https://github.com/vrassouli/Bluent/issues/465
- Branch: `v3/issue-465-tablist` → `bluent-v3`
- Canonical reference: [`docs/v3/components/tab-list.md`](../components/tab-list.md)
- Source: `src/Bluent.UI/Components/TabListComponent/`
- Overflow owner: `src/Bluent.UI/Components/OverflowComponent/`
- Styles: `src/Bluent.UI/Styles/Components/_tab-list.scss`, `_overflow.scss`
- Keyboard module: `src/Bluent.UI.Scripts/src/TabList/TabListKeyboard.ts`
- Penpot file/page/boards and saved version are recorded in the component reference and the issue body.

## 2. Source inventory and API boundary

The direct TabList API is Appearance, Size, SelectedIndex, SelectedIndexChanged, OnTabAdded and EmptyContent. ChildContent and Orientation come from Overflow. Tab direct API is Text, MenuLabel, Icon, Href, Match, Data, DeferredLoading, OnClick, Orientation, ChildContent and Actions. No new public API is proposed. Internal implementation may add protected virtual wrapper hooks to Overflow and a component-owned JS interop helper, but those do not become public consumer API.

## 3. Semantics matrix

| Variant | Native element / role | Required relationships | Keyboard owner |
| --- | --- | --- | --- |
| Panel tab with content | `button[role=tab]` | `aria-selected`, `aria-controls`; panel `role=tabpanel`, `aria-labelledby`; runtime sets `tabindex=0` only without focusable descendants, otherwise `-1` | TabList-scoped keyboard helper; native Enter/Space click |
| Panel tab without content | `button[role=tab]` | `aria-selected`; no empty panel or dangling `aria-controls` | Same TabList helper |
| Href navigation item | Native `a[href]` | `aria-current=page` when route-active; accessible name via Text or aria-label/`MenuLabel` (without forcing the overflow-only label into the visible strip) | Browser anchor navigation; no panel roving focus |
| Overflow representation | Existing `MenuItem` | MenuList/MenuItem semantics | Existing shared Popover/MenuList |

Do not put `role=tab` on route anchors or overflow MenuItems. Keep route navigation and panel selection as two separate compositions.

## 4. Keyboard contract

The panel focus strategy follows the Tabs pattern: when a selected panel has no sequentially focusable descendants, it gets `tabindex=0` so text/data-first content is reachable; when it contains links or controls, the panel gets `tabindex=-1` and Tab enters the first focusable descendant directly. Hidden panels are `tabindex=-1`. A host-scoped MutationObserver recalculates this on panel child/attribute changes. Panel tabs use manual activation. Horizontal: Left/Right moves one enabled visible tab in visual order (reverse in RTL). Vertical: Up/Down. Home/End target first/last enabled visible tab. Navigation wraps. Arrow/Home/End only move focus; Enter/Space activate the native button. Tab/Shift+Tab exit naturally. After focus returns from outside, the selected visible tab is the roving entry point; if selection resides in overflow, the first visible enabled tab is the entry point. Disabled and overflow-hidden items are skipped. Href anchors are not intercepted.

The manual model avoids mounting DeferredLoading panels merely because the user is inspecting focus position. Pointer activation, Enter and Space commit selection through the existing Blazor click callback.

## 5. Overflow / lifecycle boundaries

The existing Overflow implementation remains the single owner of ResizeObserver measurement, the overflow trigger, Popover surface, MenuList, dismissal and focus restoration. TabList opts into a dedicated visible-item measurement wrapper. Its child item layout and measurement must be validated in horizontal/vertical modes, LTR/RTL, fixed/narrow widths, and dynamic content. Keyboard listeners are scoped to one TabList root and removed in `DisposeAsync`; no document-global keyboard listener or second popup is permitted.

## 6. Fluent crosswalk

Use Fluent 2 Tab visual language and state roles: transparent/subtle appearance, selected indicator, Small/Medium/Large sizes, horizontal/vertical orientation, hover, pressed, disabled and focus-visible. Preserve Bluent-specific route links, deferred loading, data/callback and shared Overflow integration. Do not claim exact upstream React/Web Components API or pixel identity. The draft Penpot boards are design evidence only; maintainer review and implementation parity must still be recorded.

## 7. Acceptance gates still required

- Current-source Release builds for library, Demo.Pages and Demo.SSR; full solution build/tests.
- Focused renderer/contract tests and no public API drift.
- Real Chrome browser interaction across Blazor WebAssembly. Current local evidence is 31/31 assertions, including interactive-panel Tab entry, conditional panel tab stops, dark color-scheme and browser-emulated forced-colors focus visibility: `docs/v3/quality/evidence/issue-465/README.md`.
- Edge browser interaction and production-published InteractiveServer remain outstanding.
- Verify overflow measurement/reclassification, selected item hidden in overflow, trigger opening, selection/close/focus return and re-entry.
- Verify horizontal LTR/RTL, vertical, Home/End, wrap, disabled skip, manual activation, Enter/Space, Tab/Shift+Tab and no arrow interception on Href anchors.
- Light/Dark, 320px, zoom, forced-colors browser emulation; native Windows Contrast Themes and spoken AT remain separate optional product acceptance gates, not inferred from browser tests.
- Component showcase and public API/feature/state matrix, canonical docs, task Skill and migration impact entry.
- Product-owner review of Penpot and acceptance decision; exact-head CI and PR targeting `bluent-v3`.

No design acceptance, browser matrix result, native OS/AT result, PR approval or release is asserted by this document until evidence is attached.
