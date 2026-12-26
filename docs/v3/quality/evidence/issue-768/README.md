# ContextMenu #768 — evidence log

**Status:** implementation and local acceptance complete; PR/hosted exact-head CI pending; unreleased v3.
**Branch:** `v3/issue-768-contextmenu` → PR target `bluent-v3`.
**Design source:** VHD-Penpot only. Figma was not used.

## Design artifact

- File: Bluent v3 Design System — `b64f6665-c9ab-80b5-8008-c4ac99d9d000`
- Page: `141 · ContextMenu · #768` — `be0cce50-6da6-80bd-8009-27c9b418a060`
- Board 141: `141 · ContextMenu anatomy, interaction & accessibility · #768 · AI REVIEWED · SIGN-OFF PENDING` — `be0cce50-6da6-80bd-8009-27c9b4343f0d`
- Board 142: `142 · ContextMenu native input & touch fallback lifecycle · #768 · AI REVIEWED · SIGN-OFF PENDING` — `be0cce50-6da6-80bd-8009-27cc4bf92acd`
- Board 143: `143 · ContextMenu positioning, focus & accessibility · #768 · AI REVIEWED · SIGN-OFF PENDING` — `be0cce50-6da6-80bd-8009-27cc4d2dc367`
- State: Delegated AI design review and implementation parity are accepted after visual spot-check against the browser evidence. This is not an independent human designer signature or pixel-diff certification.

## Implementation scope

- Public component: `ContextMenu`, with exactly two required direct parameters: `ChildContent` and `Items`.
- Runtime: native `contextmenu`, cancellable touch Pointer Events fallback, race deduplication, post-long-press click suppression, virtual-reference placement and Popover-owned focus/dismissal/disposal.
- Composition: existing Popover, MenuList, MenuItem, MenuItemGroup and MenuDivider; no second menu/positioning/keyboard system.
- Demo: `/components/context-menus` with mouse, keyboard, RTL, nested submenu, editable-control exclusions and disposal fixture.
- Public API inventory, source routing, demo routing, migration ledger M130, component docs and task Skill include issue #768.

## Browser runtime evidence

The retained probe uses real local browser processes through CDP, and exercises both application render modes. Each cell completed all 40 assertions:

| Browser | Render mode | Result | Report |
|---|---|---:|---|
| Chrome | Blazor WebAssembly | 40/40 | `runtime/contextmenu-wasm-chrome.json` |
| Chrome | Interactive Server | 40/40 | `runtime/contextmenu-server-chrome.json` |
| Edge | Blazor WebAssembly | 40/40 | `runtime/contextmenu-wasm-edge.json` |
| Edge | Interactive Server | 40/40 | `runtime/contextmenu-server-edge.json` |
| **Total** | **4 combinations** | **160/160** | |

Each combination retains PNG evidence for mouse invocation, RTL, mobile touch, dark theme, browser-emulated forced-colors/reduced-motion, and viewport-edge placement.

Covered behavior includes:

- Native mouse `contextmenu`, Context Menu key and Shift+F10.
- Menu naming, target disclosure state, invocation coordinates, viewport collision and Escape/focus restoration. The actual Chromium AX tree exposes the named `menu` and expanded `button` target.
- Consumer MenuItem command activation and nested submenu open/close behavior.
- RTL direction, accessible naming and disclosure ARIA on native HTML targets.
- Native form controls, contenteditable regions and explicit `data-bui-context-menu-ignore` regions retain browser-owned context menus.
- Stationary touch long-press, 390×844 mobile viewport, synthetic click suppression and native-event/fallback race handling.
- Cancellation on movement beyond 8 CSS px, pointerup, pointercancel, secondary pointer, scroll and window blur.
- Dynamic ChildContent mutation: newly inserted native focusable targets receive collapsed disclosure ARIA before the first menu open; caller-authored disclosure ARIA remains preserved. A browser-injected native target with caller-owned `aria-haspopup`, `aria-expanded` and `aria-controls` retains all three values.
- Dynamic ChildContent mutation: newly inserted native focusable targets receive collapsed disclosure ARIA before the first menu open; caller-authored disclosure ARIA remains preserved.
- Component unmount/disposal: pending timer cancellation, listener removal on a detached target and removal of its Popover surface.
- Light/Dark token inheritance and browser-emulated forced-colors/reduced-motion behavior.

All four ContextMenu JSON reports record `cleanup.browserStopped=true`, `cleanup.appStopped=true`, zero failed checks, zero exceptions and zero network errors. The two WASM runs also record optional .NET browser-tools `hot-reload-settings.json` 404s; these are classified separately as optional tooling, not application/network failures. The four shared Popover reports record `errors=[]` and cleanup output `remaining=0`; a separate process scan found no QA-owned Chrome/Edge process or `bui-contextmenu-768-*` profile remaining.

The touch cases use synthetic Pointer Events and an emulated mobile viewport; no physical touch device was used.

VHD-Penpot page/boards were created and visually inspected against the browser screenshots. The connected Penpot tab became suspended before its status text could be refreshed; board titles/status markers therefore still show the earlier `SIGN-OFF PENDING` / `136/136` note. The final delegated AI review and 160/160 evidence are recorded here and in the task Skill; no design content was changed after the visual review. Forced-colors and reduced-motion were browser-emulated; native Windows Contrast Themes were not tested. Spoken screen-reader output was not tested.

## Shared Popover regression

Because ContextMenu extends the shared Popover runtime, the existing Popover browser suite was rerun on the same final implementation:

| Browser | Render mode | Result | Report |
|---|---|---:|---|
| Chrome | Blazor WebAssembly | 124/124 | `runtime/popover-regression/wasm-chrome/popover-Chrome.json` |
| Chrome | Interactive Server | 93/93 | `runtime/popover-regression/server-chrome/popover-Chrome.json` |
| Edge | Blazor WebAssembly | 124/124 | `runtime/popover-regression/wasm-edge/popover-Edge.json` |
| Edge | Interactive Server | 93/93 | `runtime/popover-regression/server-edge/popover-Edge.json` |
| **Total** | **4 combinations** | **434/434** | |

The Popover foundation compatibility contract passes 8/8 checks. This confirms the ContextMenu-specific focus and virtual-reference path did not regress the generic Popover behavior.

## Build and repository quality gates

The final local Release and repository gates have completed successfully on the current task branch:

| Check | Result |
|---|---|
| TypeScript / JavaScript build | PASS |
| SCSS build | PASS |
| Full Bluent Release solution build | PASS — 0 warnings, 0 errors |
| Demo.Pages / Demo.SSR Release build | PASS — included in full solution build |
| ContextMenu renderer/API tests | PASS — 3/3 |
| Compiled public API snapshot | PASS — source/compiled contract checks clean |
| Public inventory regression tests | PASS — 20/20 |
| Component demo route/API regression tests | PASS — 22/22 |
| Docs / Skills / Markdown contracts | PASS — 0 findings; 8 Skill files; 721 Markdown files checked |
| Popover foundation compatibility | PASS — 8/8 |
| Popover JS bundle checks | PASS — source and shipped assets match; regression tests pass |
| Component Lab queue / acceptance | PASS — 66/66 queue mappings; 20/20 acceptance tests |
| Full Release solution tests | PASS — 1,118/1,118 |
| ContextMenu browser matrix | PASS — 160/160 |
| Shared Popover browser regression | PASS — 434/434 |
| Exact-head GitHub CI / PR | Pending |
| Next v3 beta NuGet publication | Pending — after PR integration and tagged release workflow |

## Hosted CI remediation

The first hosted PR run exposed three repository quality-harness issues, not ContextMenu runtime defects:

- `audit_v3_component_demos.py` hashed raw source bytes, so Windows CRLF and Linux LF checkouts produced different generated route-ledger hashes. The generator now normalizes line endings before SHA-256; the ledger was regenerated and the regression suite verifies LF/CRLF equivalence (23/23).
- `test_v3_docs_contract.py` negative controls still used the former 66-family / 58-UI summary. They now mutate the current 67-family / 59-UI summary and prove stale totals are detected (22/22).
- `test_v3_interaction_primitives.py` required an ASCII hyphen in migration rows although the existing ledger uses an em dash. The test now accepts either documented separator without weakening the required M13–M17 rows (36/36).

These changes are test/generator portability fixes; they do not alter component runtime behavior. Hosted exact-head CI must be rerun after the remediation commit.

## AI review findings and residual limits

- The initial nested-menu probe queried only inside the parent Popover. Nested MenuItem surfaces are separate Popover portals; the probe was corrected to inspect the submenu trigger and its own controlled surface. This was a test-harness correction, not a product defect.
- Browser cleanup was hardened to terminate only processes associated with the unique QA profile. The final process scan is clean.
- The review found that plain HTML focusable targets initially lacked disclosure ARIA because only Bluent-managed Button descendants were synchronized. The shared Popover disclosure sync now covers eligible native buttons, links and tabindex targets while preserving editable controls and explicit ignore regions. The 38-assertion browser matrix verifies the native RTL button and Chromium AX exposure.
- No blocking product defect remains in the exercised runtime matrix.
- This is an AI-performed delegated review and design acceptance. No independent human designer signature, native OS contrast acceptance, spoken AT acceptance or pixel-diff certification is claimed.
- No NuGet package has been published by this task yet. Release remains subject to the v3 branch/PR workflow and the requested beta release gate.

## Review traceability

- Issue: [#768](https://github.com/vrassouli/Bluent/issues/768)
- Design/API contract: [CONTEXTMENU-DESIGN-AND-API-CONTRACT.md](../../../design/CONTEXTMENU-DESIGN-AND-API-CONTRACT.md)
- Canonical component reference: [context-menu.md](../../../components/context-menu.md)
- Runtime probe: [probe_v3_contextmenu_runtime.mjs](../../../../../scripts/quality/probe_v3_contextmenu_runtime.mjs)
