# Issue #526 — MenuDivider evidence ledger

## Scope and exact task branch

- Issue: https://github.com/vrassouli/Bluent/issues/526
- Component: `Bluent.UI.Components.MenuDivider` (`Bluent.UI` package)
- Branch: `v3/issue-526-menudivider` based on `bluent-v3`; PR target is `bluent-v3` only.
- Design: owned Bluent v3 Design System Penpot file `b64f6665-c9ab-80b5-8008-c4ac99d9d000`, page 118 (`a65f3fc3-f6d0-80b7-8009-1c90c4205c11`), three editable boards. See `docs/v3/design/MENUDIVIDER-DESIGN-AND-API-CONTRACT.md` for board IDs and design decisions.

## Contract decision and implementation

`MenuDivider` is a decorative visual separator: one `div.menu-divider[aria-hidden="true"]`, no role, no tabindex, no event handlers and no component-specific public parameters. Unmatched `role`, `tabindex`, `aria-hidden`, `contenteditable`, `accesskey` and `on*` attributes are filtered. Inherited `Id`, `Class`, `Style`, and safe `AdditionalAttributes` are retained. Logical grouping remains in `MenuItemGroup` (#527); `MenuList` (#462) remains the sole keyboard-navigation owner. Toolbar's primary `ToolbarDivider` semantics remain unchanged.

The stylesheet uses `inline-size`, `margin-block` and `border-block-end`, existing `strokeWidthThin` / `colorNeutralStroke2` tokens, and `CanvasText` in forced-colors. A Persian RTL composition is added to `/components/menus`.

## Build, tests and source contracts

| Check | Result |
| --- | --- |
| Focused `MenuDividerRenderSemanticsTests` | **3/3 passed** |
| Full Release solution test suite | **905/905 passed** |
| Release `Bluent.UI` build, `-warnaserror` | **0 warnings, 0 errors** |
| Release `Bluent.UI.Demo.Pages` build, `-warnaserror` | **0 warnings, 0 errors** |
| Release `Bluent.sln` build, `-warnaserror` | **0 warnings, 0 errors** |
| Sass `npm run build:scss --prefix src/Bluent.UI` | **Passed**; existing Dart Sass / Bootstrap deprecation warnings only |
| v3 docs and Skill contracts | **Passed** |
| Markdown link contract | **Passed, 548 files** |
| Public API inventory | **Passed; 140 types / 66 families, no API addition** |
| `git diff --check` | **Passed** |

## Browser/runtime evidence

After integrating the current `bluent-v3` base (including Tab #523 and CardFloatingAction #516), the production-published InteractiveServer route and WebAssembly route were exercised again with CDP on both installed browsers. Each run executed 36 assertions with no failures (144/144 total). The seven #526-specific assertions passed in every run:

1. Decorative `aria-hidden="true"` node; no role, tabindex, contenteditable or event attributes.
2. Divider excluded from the direct MenuList `role="menuitem"` sequence.
3. Logical block border and expected spacing.
4. Persian RTL direction and inline-axis width.
5. Programmatic focus cannot make the divider the active element.
6. At a 320px viewport, no horizontal overflow and the divider stays within its MenuList.
7. Visible system-color border under browser forced-colors emulation.

| Browser | Runtime | Passed | Failed | Report |
| --- | --- | ---: | ---: | --- |
| Chrome | WebAssembly | 36 | 0 | `chrome-wasm/menu-wasm-chrome.json` |
| Chrome | Production InteractiveServer | 36 | 0 | `chrome-server/menu-server-chrome.json` |
| Edge | WebAssembly | 36 | 0 | `edge-wasm/menu-wasm-edge.json` |
| Edge | Production InteractiveServer | 36 | 0 | `edge-server/menu-server-edge.json` |

Each run retains `menudivider-rtl.png` plus Light, Dark, forced-colors and default Menu screenshots in its evidence directory. The browser probe is `scripts/quality/probe_v3_menu_runtime.mjs`; it accepts `BLUENT_526_ONLY=1` to run the #526-specific checks without unrelated legacy root-Menu interaction checks.

## Review findings and residual limits

- No blocking source/API, rendering, keyboard-focus, RTL, narrow viewport or browser forced-colors-emulation findings remain in the executed scope.
- Forced-colors coverage uses Chromium/Edge emulation; **native Windows Contrast Themes were not tested**.
- Browser DOM/AX observations and keyboard focus probes are not spoken assistive-technology verification; **Narrator, NVDA and VoiceOver were not run**.
- Penpot boards are editable AI-authored engineering design artifacts, not human designer sign-off or pixel-diff certification.
- The four browser probes initially left temporary profiles locked. Only the four exact Bluent probe-owned profiles and their associated Chrome/Edge processes were terminated/removed; a follow-up check confirmed all four directories absent and zero remaining matching browser processes.
- Historical local integration snapshot before hosted PR reconciliation: `5b9878e60c0d8e2c673b7f4547b00fbf253665eb` (parents: prior #526 merge `3df27fe920dd83c254dd622e443b58c20eafeeef` and `bluent-v3` base `8fae69481a1eabd6e5d18244e4bdaf2330f2ee3c`). The authoritative hosted integration is PR #694 final head `0550087a0c123d8aebef9d126c3425d8e39a4edb`, merged as `a3c6c2cb367b90a7b674308daa4f28a5f21f58ae`; exact-head checks: 63 success / 4 skipped / 1 cancelled / 0 failures.

## Delegated review record

AI-performed technical, API-compatibility, semantic/accessibility and browser review was completed against the task source, docs, owned Penpot boards and evidence above. The no-direct-parameter API is preserved; no change to released 2.x source, documentation or release assets is intended. PR #694 is merged into `bluent-v3`, Issue #526 is closed and Project #5 Status is `Done`.
## Post-merge reconciliation (2026-12-23)

- PR #694 final head `0550087a0c123d8aebef9d126c3425d8e39a4edb` merged as `a3c6c2cb367b90a7b674308daa4f28a5f21f58ae` on 2026-12-17. Issue #526 is closed and Project #5 Status is `Done`.
- Exact final-head CI: **63 successes, 4 skips, 1 cancelled, 0 failures**. The cancelled check is WebKit/macOS InteractiveServer D2-D5 (run 50146692867 / job 154633145875). The final-head WebKit cell is not claimed as passed.
- Current focused tests **3/3**; current Sass, Bluent.UI Release and Demo.Pages Release builds succeed (each build 0 warnings/errors). Historical full Release solution build: 0 warnings/errors; full solution tests **905/905**.
- Four-cell Chrome/Edge × WASM/production InteractiveServer browser matrix passed **144/144** assertions; per-cell screenshots/JSON remain retained. This evidence is browser emulation, not native OS contrast or spoken AT.
- No post-merge diff in MenuDivider component source, focused tests or implementation CSS. The later `MenuDividers.razor` demo route belongs to PR #743 / Issue #421 and is not an M96 implementation change.
- No native Windows Contrast Themes, spoken Narrator/NVDA/VoiceOver, human designer sign-off, pixel-diff or WCAG certification is claimed.