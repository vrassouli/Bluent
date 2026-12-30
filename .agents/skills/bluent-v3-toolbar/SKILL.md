# Bluent v3 Toolbar — Issue #473 task Skill

> AI technical and design review complete · unreleased · task branch only. Exact-head hosted CI is pending after the final review commit. Branch v3/issue-473-toolbar targets bluent-v3. Existing 2.x docs/Skill remain authoritative for released packages.

## Sources
- Issue: https://github.com/vrassouli/Bluent/issues/473
- Canonical reference: ../../../docs/v3/components/toolbar.md
- Design/API: ../../../docs/v3/design/TOOLBAR-DESIGN-AND-API-CONTRACT.md
- API inventory: ../../../docs/v3/design/TOOLBAR-API-ASSET-INVENTORY.md
- Migration M62: ../../../docs/v3/design/MIGRATION-IMPACT-LEDGER.md
- Evidence: ../../../docs/v3/quality/evidence/issue-473/README.md
- Figma file Bluent v3 Design System, page 0:1; boards 449:260, 449:301, 449:378. All three are AI REVIEWED · DESIGN ACCEPTED (DELEGATED); not a human designer signature or pixel-diff acceptance. Native spoken AT is not claimed.
- Source: src/Bluent.UI/Components/ToolbarComponent/, src/Bluent.UI/Components/OverflowComponent/, src/Bluent.UI.Scripts/src/Toolbar/, src/Bluent.UI/Interops/ToolbarKeyboardInterop.cs.
- Demo: /components/toolbars.
- Tests: ToolbarRenderSemanticsTests.cs.

## Guardrails
- Only PR to bluent-v3. Never merge/cherry-pick to Dev/main/stable/2.x.
- #473 is a one-issue exception recorded in #473/#552; do not resume adjacent queue work.
- Preserve Toolbar, ToolbarButton, ToolbarDivider and inherited Overflow public API. When per-instance JS cleanup is needed, do not add a new public declared DisposeAsync() override; re-map IAsyncDisposable explicitly and delegate to the base contract.
- Toolbar owns role/orientation and scoped roving focus. One Tab stop, horizontal L/R (reversed RTL), vertical U/D, Home/End, wrap; native Enter/Space and Tab exit.
- Skip hidden, inert, disabled and overflowing items. Keep keyboard handling out of Popover/MenuList content. If the focused command becomes hidden while focus is inside a detached Popover/MenuList surface, update the Toolbar roving Tab stop without calling focus() on the Toolbar replacement; the popup retains focus ownership.
- Overflow owns measurement/observers; Popover owns dismissal/position/focus restore; MenuList owns menu navigation. Do not duplicate those owners.
- MenuLabel remains overflow menu title and supplies icon-only primary aria-label only when caller has no explicit ARIA name.
- ToolbarDivider is a semantic separator in primary row and MenuDivider in the overflow menu.
- No new global theme tokens, public APIs, font/icon assets, packages or service registration.
- Done requires exact-head CI and accepted merge into bluent-v3. Never publish stable NuGet.

## Browser verification

- Runner: scripts/quality/run_v3_toolbar.ps1 with Mode WebAssembly or Server.
- Probe: scripts/quality/probe_v3_toolbar.mjs. Its callback coverage uses real CDP pointer input rather than synthetic HTMLElement.click(); when multiple live regions exist, assertions must match the one containing the expected callback text.
- Set CHROME_PATH for Chrome or Edge. Server mode performs a Production publish before starting the host.
- Final matrix after current bluent-v3 base sync and independent CSS review: Chrome/Edge × WebAssembly/production InteractiveServer passed 98/98 assertions (24/24 per WASM cell, 25/25 per production Server cell). Four JSON reports are in docs/v3/quality/evidence/issue-473/. The geometry assertion measures real vertical ToolbarButton widths; all are equal within 1px.
- The Toolbar remains keyboard-operable when nested inside an ancestor Popover: exclude only popup surfaces contained by this Toolbar, not an ancestor surface. Observe its ancestor visibility chain to restore exactly one roving Tab stop when the detached surface opens. Preserve the generic Popover natural DOM Tab order; it does not trap/reorder focus. Re-home focus to the next visible source-order command if the previous command becomes disabled or hidden. The Overflow MenuList keyboard sequence is calculated from visible navigable direct menu items, not every menu item retained in the portal DOM. A delayed host-mutation assertion confirms detached MenuList focus is retained (Chrome/Edge × WASM/production Server: 29/29 per cell, 116/116 total). The consumer probe records focus() call stacks on failure and checks complete per-run browser-tree cleanup.
- Always confirm each runner's QA-owned browser cleanup reports zero remaining Chromium processes.
- MenuList consumer compatibility was re-run after the base sync: Chrome/Edge × WASM/production InteractiveServer, 29/29 each (116/116); all app/browser/profile cleanup flags true.
- Independent review found ToolbarButton emits .bui-toolbar-button while horizontal/vertical layout rules only selected legacy .toolbar-button. Added the real selector beside the legacy selector; geometry assertions prevent regression.
- Full solution after base sync: Release build 0 warnings/0 errors; 596/596 tests; docs contract 0 findings; Skill contract 0 errors; Markdown links 392 files; compiled public inventory 66/66.
- Review record: docs/v3/quality/evidence/issue-473/AI-REVIEW.md. Native spoken AT, native Windows Contrast Themes and pixel-diff certification are not claimed. Exact-head hosted CI remains required.
