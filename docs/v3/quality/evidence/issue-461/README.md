# Issue #461 — Menu root evidence ledger

> Active implementation on `v3/issue-461-menu`; unreleased and not yet merged into `bluent-v3`. Project #5 Status remains **In progress** pending maintainer/design-owner sign-off and the remaining native accessibility/design review gates. Exact-head hosted CI passed on source commit `956d161a` after fixing a Blazor Server dismissal/rebind race.

## Ownership and scope

- #461 owns the root `Menu` component: existing public parameters (`Trigger`, `Items`, `Placement`), inherited root identity/style/Tooltip, managed Bluent Button disclosure, root Popover container, accessible naming of the contained MenuList, root placement and open/close lifecycle.
- [#462](https://github.com/vrassouli/Bluent/issues/462) owns `MenuList`; [#517](https://github.com/vrassouli/Bluent/issues/517) owns `MenuItem`; [#526](https://github.com/vrassouli/Bluent/issues/526) owns `MenuDivider`; [#527](https://github.com/vrassouli/Bluent/issues/527) owns `MenuItemGroup`. This PR does not change their source, public APIs or implementation. The Menu showcase consumes `MenuItemGroup` and `MenuDivider` only as existing content-composition examples required by the source-census evidence policy.
- Exactly one semantic `role="menu"` is emitted: by the existing MenuList. The Popover surface is the controlled detached container; it is not a second nested menu role.
- No new public Menu parameter, enum, component type or design token is introduced. Existing Popover `AccessibleTriggerState` and the existing Bluent Button managed-menu cascade are reused.

## Design provenance

- Issue: [#461](https://github.com/vrassouli/Bluent/issues/461).
- Task branch: `v3/issue-461-menu`; based on `origin/bluent-v3` at `78473816`.
- Draft PR: [#601](https://github.com/vrassouli/Bluent/pull/601), target `bluent-v3`.
- Existing working file: [Bluent v3 working Figma file](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc), page `14:2`; boards [root anatomy/API](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc?node-id=213-169), [root trigger/accessibility](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc?node-id=213-305), [root states/placement/theme/RTL](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc?node-id=213-375). Figma fallback was used because the Penpot connection was unavailable. All three editable boards were updated, visually inspected, and checked against the implemented root contract; their status is **DRAFT · ENGINEERING PARITY CHECKED · MAINTAINER SIGN-OFF PENDING**. The RTL board now records that the detached Popover surface copies the trigger direction before logical placement. Roboto is a temporary canvas font only; runtime typography remains unchanged. This is engineering evidence, not independent designer approval or pixel-diff certification.
- API/reference: [Menu v3 root reference](../../../components/menu.md) and [design/API contract](../../../design/MENU-DESIGN-AND-API-CONTRACT.md).

## Local automated validation

| Check | Result | Scope / boundary |
| --- | --- | --- |
| TypeScript / Webpack ESM + Global | PASS | Both production bundles and source maps generated from the root trigger Enter/Space handler. |
| Sass component CSS | No Menu-specific Sass change | No #461 item/list styling changes; existing CSS asset consistency is covered by the Popover bundle gate. |
| Full Release solution build with warnings as errors | PASS, **0 warnings / 0 errors** | `dotnet build Bluent.sln --configuration Release --no-restore -warnaserror`. |
| Focused Menu HtmlRenderer tests | PASS, **5/5** | Managed Button disclosure attributes, host identity/style/unmatched attributes, accessible-name routing helpers, unchanged three-parameter public API, custom trigger content. Portal-created menu content is validated in the browser, not HtmlRenderer. |
| Full solution tests | PASS, **472/472** | `dotnet test Bluent.sln --configuration Release --no-build`; 0 failed, 0 skipped. |
| Public CLR inventory | PASS, **unchanged** | 140 fully-qualified public CLR types, 8 shared owned bases, 817 declared component properties; no public contract baseline change. |
| Public source/family census | PASS | `scripts/quality/audit_v3_public_inventory.py --check`; 140 source candidates / 66 retrieval families. The Menu showcase retains usage evidence for the separately owned #526 MenuDivider and #527 MenuItemGroup without changing either component. |
| Popover JS bundle/source contract | PASS | Source, generated ESM/global bundles, maps and shipped assets match. |
| Popover JS regression suite | PASS, **26/26** | `scripts/quality/test_v3_popover_js_bundle.py`; the compiled Popover assets include trigger-direction propagation for detached Menu surfaces. |
| Dedicated Menu root browser probe | PASS, **40/40 per run** | `scripts/quality/probe_v3_menu_runtime.mjs`; Chrome WASM and Chrome published InteractiveServer, each with a fresh headless browser profile. |
| Generic Popover runtime regression probe | PASS, **91/91 Server; 122/122 WASM** | Real Chrome on MacBook3, covering Popover keyboard/ARIA, detached surface lifecycle, live accessible-name refresh, nested surface stack, positioning, reduced motion, theme propagation and async Calendar callbacks. This is shared-infrastructure evidence, not MenuList/MenuItem acceptance. |
| v3 docs contract | PASS, 0 findings | `scripts/quality/check_v3_docs_contract.py`. |
| Markdown links | PASS | 319 Markdown files checked. |
| v3 Skills contract | PASS, 0 errors | 7 reviewed files. |
| Git whitespace validation | PASS | `git diff --check`. |

## Real-browser validation — Chrome / WebAssembly and InteractiveServer

The dedicated probe starts a fresh local host and an isolated real Chrome process through CDP. WebAssembly runs in Debug with its correct `/` base path; Release is intentionally based at `/Bluent/` for the published site and is not launched from the domain root. InteractiveServer waits for the live circuit-ready marker before interaction. This avoids counting static SSR as an interactive pass.

| Scenario | Result | Evidence |
| --- | --- | --- |
| Managed trigger and pointer opening | PASS | Real pointer input opens the detached surface and updates `aria-expanded`; exactly one semantic `role=menu` is exposed. |
| Root keyboard entry | PASS | Real CDP keydown/up for Enter, Space, ArrowDown and ArrowUp; ArrowUp focuses the last enabled item and the other entry keys focus the first. |
| Focus lifecycle | PASS | Escape closes and restores trigger focus; Tab exits without trapping focus; outside pointer closes the root surface. |
| Accessible name — explicit label | PASS | `aria-label="File commands"` is exposed as the accessible name of the one semantic menu node. |
| Accessible name — labelled by | PASS | `aria-labelledby="custom-menu-label"` produces the menu name `Account commands`; the account icon trigger has its separate accessible name. |
| Accessible name — fallback | PASS | With neither caller naming attribute, the MenuList has `aria-label="Menu"`. |
| Root placement | PASS | BottomStart, TopEnd and RightStart are verified against trigger/surface bounds and the resolved placement class. |
| RTL root placement | PASS | Persian RTL Menu surface inherits the trigger's computed `dir=rtl`; BottomStart aligns the floating surface to the trigger's logical start edge. |
| Light / Dark | PASS | Computed Menu surface backgrounds/foregrounds differ as expected while the single named menu remains visible. |
| Forced-colors browser emulation | PASS | `forced-colors: active` is emulated in Chrome; the open root surface remains visible with one semantic menu role and system color values. This is not a native Windows Contrast Themes test. |
| JavaScript / application resource diagnostics | PASS | No JS exceptions or failed app resource requests; the optional Debug hot-reload settings 404 is recorded separately as development tooling only. |
| Popover disclosure rebind during open/close | PASS | Two additional real-Chromium checks rebind the managed trigger while the surface is opening (CSS show precedes registry insertion) and while a KeepSurface close transition retains its show class after logical close. Opening remains aria-expanded=true; closing remains aria-expanded=false. |

Both local runs passed **40/40 assertions**:

The two additional checks exercise the shared Popover disclosure-rebind edge in the live Chromium session: the trigger is rebound once while opening (the surface CSS show class is set before it enters the logical open registry) and once during closing (the KeepSurface retains its class during transition after logical close). A dedicated closing-surfaces marker prevents the latter rebind from restoring aria-expanded=true, without treating the opening transition as collapsed.

- WebAssembly / Chrome: `local-runtime/wasm-chrome/menu-wasm-chrome.json` and screenshots in `local-runtime/wasm-chrome/`.
- InteractiveServer / Chrome: `local-runtime/server-chrome/menu-server-chrome.json` and screenshots in `local-runtime/server-chrome/`.

The local MacBook3 host did not have Edge installed. The new GitHub Actions workflow `.github/workflows/v3-menu-runtime-contract.yml` runs the same dedicated probe across Chrome/Edge × WebAssembly/Server. The first cold Windows WASM run timed out during the implicit Debug build before Menu assertions began; the probe now separates a Debug build (up to 300 seconds) from host startup (`--no-build`). The exact-head matrix subsequently completed **4/4 PASS** on commit `5ca9f666c4cb4880fa666bc6a73072e88d264a57`: [Menu Runtime CI](https://github.com/vrassouli/Bluent/actions/runs/47676532125).

## Remaining evidence before Review/Done

- Exact-head hosted CI passed on source commit `956d161a9965252c82d875ddaf2bf8097bc4ab60`: [Interaction Source Contract](https://github.com/vrassouli/Bluent/actions/runs/47691921141) — 5/5 jobs, including Popover Edge/Server **91/91**; [Menu Runtime Contract](https://github.com/vrassouli/Bluent/actions/runs/47692031304) — 4/4 browser/render-mode cells, including Menu Edge/Server **40/40**; and [Button Runtime Contract](https://github.com/vrassouli/Bluent/actions/runs/47691930957) — 1/1 job. The previous SHA exposed Edge/Server failures; those were fixed and retested, not waived. PR #601 remains Draft pending documented design-owner sign-off and native accessibility/design-review gates.
- The Figma boards are still deliberately DRAFT. They are updated to **ENGINEERING PARITY CHECKED · MAINTAINER SIGN-OFF PENDING**; a human maintainer/designer must record the separate acceptance decision. The Figma canvas font remains a temporary Roboto substitute because Segoe UI is absent from the connected font catalog; the runtime font is unchanged and no typography pixel-diff is claimed.
- Browser-emulated forced-colors is covered. Native Windows Contrast Themes, native OS UI Automation, and spoken Narrator/NVDA/VoiceOver verification remain unavailable in this run and are not claimed.
- No Edge executable was installed on the local MacBook3; the new hosted workflow is responsible for that half of the browser matrix.

## Acceptance boundary

Do not claim MenuList/MenuItem keyboard, item selection, deep submenu, checkbox/radio, item focus or item-overflow acceptance under #461; these belong to #462/#517. Do not claim independent human designer approval, pixel-diff certification, native OS contrast, spoken AT or hosted CI unless evidence is recorded. No stable 2.x package, release, deployment, `Dev` or `main` branch is modified.

## Shared Popover follow-up boundary

The separate generic Popover runtime fixture now passes in full on MacBook3 / real Chrome:

- InteractiveServer: **91/91 PASS** — `local-runtime/popover-server-chrome/popover-chrome.json` plus screenshots in the same folder.
- WebAssembly: **122/122 PASS** — `local-runtime/popover-wasm-chrome/popover-chrome.json` plus screenshots in the same folder.

All nine new Popover PNG captures passed the repository's fail-closed PNG integrity inspector: valid CRC/chunks, nonblank decoded pixel data and **756×413** dimensions. This is file-integrity evidence only, not a visual-parity or design-approval claim.

The harness fixes include browser-valid `keyDown` + `keyUp` for Enter, rechecking the #457 theme-probe hit target after hover layout settles, waiting for the asynchronous Blazor theme update before issuing the next key, and explicitly focusing the owning opt-in trigger before each Escape assertion (the shared Popover intentionally lets unrelated Escape events reach a parent Modal). The Windows CI harness also waits for the live-named trigger to remain connected, enabled, and focused across the Server render before dispatching Enter; the previous one-shot focus call could race a replacement render. A second product fix was required for the Button-managed Edge/Server path: the opening surface is now added to the logical open stack before the final disclosure ARIA write, so an intervening Blazor rebind reads the committed open state instead of writing aria-expanded=false. A real synthetic browser regression replaces the trigger during `showSurface` and proves the current element ends with `aria-expanded=true`. The close path now also reconciles `aria-expanded=false` against the latest trigger after the Blazor Server dismissal acknowledgement, repairing cases where the Server render replaces the focused trigger and restores stale disclosure markup. A dedicated synthetic regression verifies the replacement trigger ends collapsed and owns focus. The zero-motion test was changed to issue exactly one hit-tested native pointer click, avoiding duplicate asynchronous Server callbacks.

These runs cover shared Popover mechanics and the existing #457 WASM scenarios; they do not represent Edge, native Windows contrast, or spoken screen-reader approval, and they are not MenuList/MenuItem acceptance under #462/#517. The Menu root probe remains 40/40 for both renderers, the Button managed-menu probe remains 52/52 for both renderers. The exact-head hosted CI for trigger replacement, open-stack ordering, and post-dismissal stable-focus/disclosure regression guards is green on source commit `956d161a`; Popover, Menu and Button workflows all passed.
