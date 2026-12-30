# List — design and interaction contract

**Issue:** #468
**Implementation baseline:** 2026-12-10
**Design state:** three editable issue-specific Figma fallback boards created 2026-12-11 after the canonical Penpot connection became unavailable. Delegated AI technical review is recorded; no independent human design sign-off or pixel-diff approval is claimed.

## Design provenance

Owned Penpot file: **Bluent v3 Design System** (`b64f6665-c9ab-80b5-8008-c4ac99d9d000`).

Page 85 — **85 · List anatomy & behavior contract · #468 · DRAFT** (`68e15949-3fec-800f-8009-135961a0b6b1`).

| Board | Purpose | Node ID |
| --- | --- | --- |
| Anatomy, public API and semantic modes | Selection, navigation, action/static modes and public parameter map | `68e15949-3fec-800f-8009-135961d5a06f` |
| States, themes and responsive behavior | Rest, hover, focus-visible, selected, Light/Dark, 320/390/desktop | `68e15949-3fec-800f-8009-135a2aeebc0d` |
| Keyboard, accessibility and RTL | ARIA ownership, keyboard, route/lifecycle, RTL and exclusions | `68e15949-3fec-800f-8009-135a313ca383` |

The original Penpot Page 85 remains a Draft / Review Required source because the Penpot MCP connection was unavailable during close-out. Per the repository fallback workflow, the issue-specific design record was completed in the owned Bluent v3 Figma working file instead. The three editable boards are on page `00 · Foundation research (#417)` at x=22600 onwards (kept in the existing page because this Figma file is at its three-page plan limit):

| Board | Purpose | Figma node |
| --- | --- | --- |
| `01 · List anatomy, API & semantic modes` | Anatomy, API surface, selection/navigation/action modes | `292:5` |
| `02 · List states, themes & responsive behavior` | Default/hover/selected/focus, Light/Dark, responsive and verified 200% zoom state | `292:63` |
| `03 · List keyboard, accessibility & RTL` | Keyboard, ARIA, lifecycle, direction and exclusions | `292:120` |

Figma file key: `JfxkDgSbNr8W0ppUZPQPHc`. [Open the List anatomy board in Figma](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc?node-id=292-5). The boards use editable native frames/text rather than flattened reference screenshots. Their status is a delegated AI technical design review only; it is not an independent human designer signature, pixel-diff certification or blanket accessibility certification.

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



## Genuine 200% browser zoom acceptance

A separate test was run in a headed Microsoft Edge window against the production-published InteractiveServer route `/compatibility/lists-server`. Browser zoom was changed using native Windows `keybd_event` keyboard input (`Ctrl+Shift+OEM_PLUS` five times); no CDP device-scale factor, CSS zoom, page transform or viewport emulation was used.

**Result: 7/7 checks passed.** The measured `devicePixelRatio` changed from 1 to 2, the CSS viewport width changed from 1016 to 508 pixels, the document had no horizontal overflow (500/500 CSS pixels), all four named options remained rendered and visible with 36px option height, `Ctrl+0` restored the original DPR and viewport exactly, and the browser emitted no unexpected console, exception, HTTP or network errors.

Evidence: [the zoom QA report](../quality/evidence/issue-468/zoom/edge-server-native-browser-zoom-200.json), with before/200%/reset screenshots in the same directory. Reproduce with `powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts/quality/run_v3_list_zoom.ps1` on the Windows Dev01 runner.

## Acceptance evidence and limitations

The four-cell Chrome/Edge × WebAssembly/production InteractiveServer matrix is recorded in [the #468 browser evidence report](../quality/evidence/issue-468/README.md): 20/20 assertions passed in each cell. Renderer contract coverage is `ItemsListRenderSemanticsTests`. The browser probe uses Chromium DevTools Protocol to drive the real Blazor event handlers and capture DOM/AX diagnostics.

Chromium forced-colors and reduced-motion are browser emulations, not native Windows Contrast Themes verification. Chromium accessibility-tree output is diagnostic, not spoken Narrator/NVDA/VoiceOver acceptance. A separate native Windows 11 High Contrast White run with headed Edge, Windows UI Automation and NVDA 2026.3.2 passed 7/7 checks. NVDA speech-event evidence covers the four exercised option names and native ArrowDown/Space paths only; other contrast palettes, Narrator, JAWS, VoiceOver and comprehensive spoken-content acceptance remain unverified. The issue-specific Figma fallback boards are editable and carry delegated AI technical review status. The original Penpot Page 85 remains Draft / Review Required while its MCP connection is unavailable. Do not infer independent human design approval or pixel-diff parity from the design boards or browser screenshots.

## Issue #524 ListItem design provenance

The independent ListItem design is in the owned Penpot file **Bluent v3 Design System**, Page 115 (`9496bca2-43d8-8054-8009-1b4ad16c4677`). Page 115 is marked AI REVIEWED.

The page contains three editable issue-specific boards:

- Anatomy, API and semantics: `9496bca2-43d8-8054-8009-1b4afedc2319`.
- Size, appearance and state matrix: `9496bca2-43d8-8054-8009-1b4b6c814977`.
- Keyboard, ARIA and RTL: `9496bca2-43d8-8054-8009-1b4b7051c635`.

All three boards are marked **AI REVIEWED - DESIGN ACCEPTED (DELEGATED)** after source/API/behavior and browser-state review. This is an AI-performed design review, not an independent human designer signature or pixel-diff certification. This issue-specific Penpot page is separate from the existing #468 List design artifact on Page 85.

The #524 API extension is intentionally narrow: `ListItemSize` and `ListItemAppearance` affect visual presentation only. `ItemsList` continues to own collection semantics, selection and keyboard behavior. Disabled remains a native HTML boolean attribute; no typed `Disabled` parameter is added. No density API, hierarchy, drag/drop, provider or virtualization behavior is introduced by this issue.