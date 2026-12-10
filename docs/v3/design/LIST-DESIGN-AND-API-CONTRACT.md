# List — design and interaction contract

**Issue:** #468
**Implementation baseline:** 2026-12-10
**Design state:** three editable Penpot boards; Draft / Review Required. Not an independent human design approval.

## Design provenance

Owned Penpot file: **Bluent v3 Design System** (`b64f6665-c9ab-80b5-8008-c4ac99d9d000`).

Page 85 — **85 · List anatomy & behavior contract · #468 · DRAFT** (`68e15949-3fec-800f-8009-135961a0b6b1`).

| Board | Purpose | Node ID |
| --- | --- | --- |
| Anatomy, public API and semantic modes | Selection, navigation, action/static modes and public parameter map | `68e15949-3fec-800f-8009-135961d5a06f` |
| States, themes and responsive behavior | Rest, hover, focus-visible, selected, Light/Dark, 320/390/desktop | `68e15949-3fec-800f-8009-135a2aeebc0d` |
| Keyboard, accessibility and RTL | ARIA ownership, keyboard, route/lifecycle, RTL and exclusions | `68e15949-3fec-800f-8009-135a313ca383` |

The boards are editable and were exported and visually inspected. They remain design drafts; the implementation and browser matrix establish code behavior, not independent human design sign-off or assistive-technology certification.

## Semantic ownership

| Consumer intent | Root and child semantics | Keyboard/focus contract |
| --- | --- | --- |
| Single selection | `div[role=listbox]` with `div[role=option]`; `aria-selected` per item | One roving tab stop. ArrowUp/Down move focus and selection. Home/End move to first/last and selection follows focus. Space selects active. Enter has no special behavior. |
| Multiple selection | Same listbox/option pattern with `aria-multiselectable=true` | ArrowUp/Down and Home/End move focus without selection change. Space toggles active option. |
| Navigation | `ul[role=list]` → `li` → native `a[href]` | Browser-native Tab, Enter and modifier-click. Active route uses `aria-current=page`. |
| Action/static | `ul[role=list]` → `li` → native `button` for OnClick, otherwise static content | Browser-native button Tab/Enter/Space. Static rows are not focusable. |

A List is flat. Tree owns hierarchy, DataList owns provider-backed/virtualized collections, NavList owns its dedicated navigation presentation, and MenuList owns menu semantics. DropdownList retains its existing composite renderer and keyboard contract.

## State model and controlled selection

- **Active/focused option:** the current roving-focus target.
- **Selected option:** the externally observable selection state; in single mode focus movement changes selection (selection follows focus).
- **Disabled option:** `aria-disabled=true`; excluded from focus and selection. Disabled support is attribute-based in this implementation, not a new public parameter.
- **Route current:** computed from `Href` and `Match`, exposed as `aria-current=page`; it is not the listbox selected state.
- `Selected` is a controlled component parameter. A consumer should bind it with `@bind-Selected` or handle `SelectedChanged`; a literal value is reapplied on parent render.

Multi-select uses a decorative check indicator; it is not a nested Checkbox. Custom option content is presentational and must not contain interactive descendants.

## Callback ordering

For a user selection change:
1. Update the item's local selected state.
2. Invoke `SelectedChanged`.
3. Reconcile single-selection exclusivity when applicable.
4. Invoke `SelectedItemsChanged` once with a detached array snapshot of selected items.
5. Invoke the optional `OnClick` callback.

Keyboard selection uses the same item state/callback path. Arrow movement in multiple mode does not raise selection callbacks. Initial selected items retain component initialization notification behavior.

## Fluent / WAI-ARIA crosswalk

| Reference concept | Disposition | Bluent decision |
| --- | --- | --- |
| Fluent 2 List — flat selectable collection | Supported | `ItemsList` + `ListItem`; selection remains in source public API. |
| Fluent 2 selection/multiple selection visuals | Supported with Bluent extension | Fluent-inspired state styling; decorative check indicator avoids a nested interactive control. |
| Navigation list | Not applicable to listbox | Native links inside list semantics; route state via `aria-current`. |
| WAI-ARIA Listbox Pattern | Supported | Named listbox, option roles, selected state, roving focus and keyboard model. |
| WAI-ARIA Tree pattern | Not applicable | Hierarchical navigation remains Tree's responsibility. |
| Menu/menuitem and popup behavior | Not applicable | MenuList and popup components own these patterns. |
| Data provider, item virtualization and drag/drop | Not supported by this family | DataList remains separate; no drag or virtualization API is added. |
| Disabled/size/density public parameters | Not applicable to existing API | No new public parameters are introduced under #468. |

## Responsive, visual and direction rules

- A single density is used because the existing API has no Size/Density parameter.
- Item content may shrink/wrap according to host content; icon and marker slots remain stable.
- Use logical inline-start/end margins and focus treatment so RTL mirrors without changing semantic order.
- Light/Dark use existing Bluent theme tokens. Forced-colors uses system Highlight/HighlightText colors; state must not be conveyed by color alone.
- Reduced-motion disables component transitions and decorative selection animation.
- Confirm actual host/browser theme after bundling; Penpot geometry alone is not proof of responsive or contrast acceptance.

## Lifecycle and integration

- `ListItem` registers with the owning `ItemsList`, subscribes to `NavigationManager.LocationChanged`, and deregisters/unsubscribes on disposal.
- The selection-list root attaches a small JS keyboard scroll guard only while interactive. It prevents default page scrolling for handled Arrow/Home/End/Space keys, never suppresses Tab/Shift+Tab or Enter, and ignores editable targets.
- `DataList<TItem>` and `DropdownList` use the preserved legacy renderer; their provider/virtualization and keyboard responsibilities are not transferred to direct List.
- `HierarchyItemBrowser` uses None mode with a dedicated item-selection button and separate rename/delete buttons.
- Production InteractiveServer is exercised through `/compatibility/lists-server`, an explicit `@rendermode InteractiveServer` wrapper that hosts the exact shared Lists showcase; the ordinary shared route is prerendered in the SSR host.

## Acceptance evidence and limitations

The four-cell Chrome/Edge × WebAssembly/production InteractiveServer matrix is recorded in [the #468 browser evidence report](../quality/evidence/issue-468/README.md): 20/20 assertions passed in each cell. Renderer contract coverage is `ItemsListRenderSemanticsTests`. The browser probe uses Chromium DevTools Protocol to drive the real Blazor event handlers and capture DOM/AX diagnostics.

Chromium forced-colors and reduced-motion are browser emulations, not native Windows Contrast Themes verification. Chromium accessibility-tree output is diagnostic, not spoken Narrator/NVDA/VoiceOver acceptance. The Dev01 session has not recorded a native Windows contrast run or a spoken screen-reader session. The Penpot Page 85 boards remain Draft / Review Required; do not infer human design approval or pixel-diff parity from the browser screenshots.
