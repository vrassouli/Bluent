# DataPager #476 — implementation and acceptance evidence

> Status: **PR #631 merged into `bluent-v3` on 2026-12-12** (merge commit `de9b8379df5b02123aac3cd50e48c730ac742c1f`); v3 source integrated, but not released as a NuGet package. This records local and hosted evidence, AI-performed technical/accessibility review, and explicit evidence limits. It does not claim human sign-off or package release.

## Scope and provenance

- Issue: [#476 — DataPager](https://github.com/vrassouli/Bluent/issues/476)
- Base: `bluent-v3`; task branch: `v3/issue-476-datapager`
- PR: [#631](https://github.com/vrassouli/Bluent/pull/631), targeting `bluent-v3` (draft state is updated after the evidence sync commit and final-head rerun).
- Canonical reference: [DataPager v3](../../../components/data-pager.md)
- Design/API contract: [DataPager design/API](../../../design/DATAPAGER-DESIGN-AND-API-CONTRACT.md)
- **Primary editable design source:** Penpot — `Bluent v3 Design System` (`fileId=b64f6665-c9ab-80b5-8008-c4ac99d9d000`), page `87 · DataPager anatomy, states & accessibility · #476 · AI REVIEWED` (`pageId=f7ee29a8-1f36-8010-8009-162983595365`).
- Board 1 — `#476 · DataPager anatomy & public API` (`f7ee29a8-1f36-8010-8009-1629cfeca6f2`).
- Board 2 — `#476 · DataPager states, themes & responsive behavior` (`f7ee29a8-1f36-8010-8009-1629e623b8db`).
- Board 3 — `#476 · DataPager accessibility, keyboard & lifecycle contract` (`f7ee29a8-1f36-8010-8009-1629e90a594d`).
- The three Penpot boards are editable, exported and visually inspected. Board 2 records `MaxPageButtons = clamp(MaxPageButtons, 1, 100)`. The earlier Figma drafts are historical alternate work, not the canonical source. This is AI-authored/AI-reviewed work, not an independent human designer signature or pixel-diff certification.

## Implemented locally

- Reworked the component around native Bluent `Button` / `ButtonGroup` controls and a named `nav` landmark.
- Preserved the existing 18 direct public parameters (no new public component API).
- Implemented controlled callback mode, unbound local navigation state and query-string URL mode with custom query key, repeated values and fragment preservation.
- Bounded page controls to a maximum of 100 and used wide arithmetic for extreme page counts.
- Added exactly one `aria-current="page"`, caller naming overrides, localized icon-only names, native boundary disabled behavior and `fa-IR` / English resource entries.
- Added wrapping responsive groups, RTL directional icon mirroring, callback and URL demo specimens, canonical docs, task Skill and migration ledger M65 (Tree retains M64).

## Build and test validation (2026-12-12)

| Check | Result | Notes |
|---|---:|---|
| Focused `DataPagerRenderSemanticsTests` | 20/20 passed | Renderer/API behavior tests. |
| Full Release solution build | 0 warnings / 0 errors | `--no-restore -warnaserror`. |
| Full Release solution tests | 623/623 passed | Includes the synced `bluent-v3` base. |
| `Bluent.UI`, Demo.Pages and Demo.SSR targeted Release builds | Passed | 0 warnings / 0 errors each at the recorded checkpoint. |
| Embedded localization | Passed | English (`en-US`) and Persian (`fa-IR`) resolved using the actual embedded resource manager. |
| Sass / generated component CSS | Passed | The DataPager selectors are present in the minified bundle. |
| Docs / Skill / Markdown-link / public inventory / Component Lab gates | Passed at the recorded checkpoint | 400 Markdown files checked; 66/66 issue mappings; shared Component Lab counts remain 18 pilots, 16 browser specimens, 0 accepted families. |

## Retained local real-browser evidence

Chrome `159.0.8154.58` was used with the real Blazor hosts and Chromium DevTools Protocol. Each runtime has **23/23 checks passed**:

| Runtime | Result | Retained files |
|---|---:|---|
| WebAssembly | 23/23 passed | `browser-local/chrome-webassembly-datapager.json` plus initial, 320px, dark and forced-colors PNGs. |
| Production `InteractiveServer` | 23/23 passed | `browser-local/chrome-interactiveserver-datapager.json` plus initial, 320px, dark and forced-colors PNGs. |

Both runs verified actual pointer hit-testing, Enter activation, parent-owned callback behavior, URL query navigation with duplicate unrelated query values and a fragment, native disabled buttons and native anchors, RTL layout, the single current-page marker and named navigation landmarks. Both passed at 320, 390, 768 and 1440 CSS-pixel widths without horizontal overflow. Dark-token changes and browser-emulated `forced-colors` / `prefers-reduced-motion` were checked; the Chromium accessibility tree exposed the named navigation landmarks. Each local JSON records `commit: "local"`; these artifacts are local corroboration and are **not represented as proof of a GitHub-hosted exact-SHA run**.

Both local runtime JSON records report zero console errors, zero uncaught page exceptions and zero failed resources. The forced-colors screenshots are browser media emulation only, not a native Windows High Contrast session.

## Hosted CI findings, remediation and final Windows acceptance

The two earlier Windows failures exposed and resolved distinct test-harness issues:

- Run [#49016427186](https://github.com/vrassouli/Bluent/actions/runs/49016427186): the old 15-second `InteractiveServer` interaction timeout was too short; the retained diagnostics showed the parent page eventually advanced. The probe now uses a 60-second `InteractiveServer` transition wait and retains 15 seconds for WebAssembly.
- Run [#49022327628](https://github.com/vrassouli/Bluent/actions/runs/49022327628): after the timeout fix, Chrome/InteractiveServer passed the click, Enter, URL, RTL, responsive, theme and AX checks, but its last resource assertion found that generated component CSS was absent from the published static-web-assets manifest (HTTP 404). The runners now remove the stale output, build `Bluent.UI` separately, verify that the CSS was regenerated, and only then build/publish the consumer host. A separate `CHROME_PATH` / `BLUENT_BROWSER_PATH` mismatch in the generic browser workflow was fixed by exporting both variables.

**Final hosted acceptance on task-branch head `e138f17081e25d869d81f5b2053175f81bcb0072`:** [run #49023053971](https://github.com/vrassouli/Bluent/actions/runs/49023053971) completed successfully on synthetic PR merge commit `6a808dd7474cc22def49fe35ccca3eed02d0de42`.

| Browser | Runtime | Result | Browser version |
|---|---|---:|---|
| Chrome | WebAssembly | 23/23 passed | `158.0.8127.108` |
| Chrome | Production `InteractiveServer` | 23/23 passed | `158.0.8127.108` |
| Edge | WebAssembly | 23/23 passed | `158.0.4370.61` |
| Edge | Production `InteractiveServer` | 23/23 passed | `158.0.4370.61` |
| **Total** | **4 cells** | **92/92 passed** | **No failed assertions** |

All four hosted JSON reports show zero console errors, zero uncaught page exceptions and zero failed resource requests. Each report retains four PNG views: initial, 320px, dark-theme and forced-colors emulation. The JSON and all sixteen screenshots are committed under `browser-windows/`; the run's GitHub artifacts are also available for seven-day retention. The four viewport widths 320/390/768/1440 passed in all four cells; each run exercises pointer hit-testing, Enter activation, parent-owned callback state, URL query + repeated filter pairs + fragment preservation, native boundary-disabled buttons, native page anchors, RTL, named navigation landmarks, dark theme, forced-colors/reduced-motion emulation and Chromium AX inspection.

The same workflow's **generic Chrome/Edge × Server/WASM matrix passed 4/4**. The Release build/test gate, package boundary, docs, Skills, token contract, public census, Component Lab, interaction-source, real browser lab, Firefox portal and WebKit portal workflows all completed successfully. `gh pr checks 631` reported **68/68 SUCCESS** at this checkpoint. The Release baseline job passed solution build, tests and five-package validation; local full Release checks remain 623/623 tests and 0 warnings / 0 errors.

The run includes synthetic merge commit `6a808dd...`, which tests the PR head merged with its target at that time; the PR task branch head is `e138f170...`. It is not a native Windows Contrast Themes session: `forced-colors` and reduced-motion are browser media emulation. No spoken screen-reader acceptance, WCAG certification or independent human designer approval is claimed.

The stylesheet generator issue is also guarded by the fail-closed source checker: both runners must generate the Bluent.UI CSS before building/publishing the consuming host, and must fail if the bundle is still missing.

## Design, accessibility and evidence limits

- Penpot provides the editable anatomy/API, responsive/theme and accessibility/keyboard/lifecycle boards, and implementation parity was reviewed against those decisions.
- Dark theme and forced-colors/reduced-motion media behavior are exercised with browser emulation. This is not native Windows Contrast Themes testing.
- Chromium's accessibility tree was inspected. Spoken screen-reader output, native assistive-technology acceptance, WCAG certification and screenshot pixel-diff certification are not claimed.
- The review is AI-performed; it is not an independent human maintainer approval or designer sign-off.

## Isolation and counting

- Dedicated #476 evidence is **not** a nineteenth Component Lab representative pilot. Shared #421 counters remain 18 representative specimens, 16 browser-backed samples and 0 accepted families.
- No `Dev`, `main`, stable/2.x source, package, NuGet release or deployment was changed.
- PR [#631](https://github.com/vrassouli/Bluent/pull/631) subsequently merged into `bluent-v3` on 2026-12-12 (merge commit `de9b8379df5b02123aac3cd50e48c730ac742c1f`). The earlier Draft/Review state described at this checkpoint is historical; the merge does not imply publication of a v3 NuGet package.

## Delegated AI review checkpoint

| Criterion | Review result | Evidence / limitation |
|---|---|---|
| Public API compatibility | Pass | All 18 direct parameters preserved; focused tests and source inspection. |
| State ownership | Pass | Parent-owned `PageChanged`, unbound local state and URL mode are covered. |
| URL behavior | Pass | Exact query key, repeated unrelated values and fragment preservation; native anchors and disabled buttons. |
| Large/invalid ranges | Pass | Empty page count behavior, 1–100 clamp, wide arithmetic, end-window behavior and `int.MaxValue` coverage. |
| Semantics / localization | Pass | Named native `nav`, single current-page marker, localized icon names, actual `en-US` / `fa-IR` resource resolution. |
| Styling / responsive / RTL | Pass locally | Chrome evidence at 320/390/768/1440; Penpot Board 2 records responsive and maximum-button behavior. |
| Theme / motion / AX | Pass with emulation limits | Dark-token change, browser forced-colors/reduced-motion emulation and Chromium AX navigation tree. No native Windows or spoken AT claim. |
| WebAssembly live interactions | Pass locally and hosted | Local Chrome 23/23; hosted Chrome and Edge 23/23 each on run #49023053971. |
| Production InteractiveServer live circuit | Pass locally and hosted | Local Chrome 23/23; hosted Chrome and Edge 23/23 each on run #49023053971 after the 60-second transition threshold and static-asset ordering fixes. |
| Generic compatibility matrix | Pass | Chrome/Edge × Server/WASM 4/4 passed on run #49023053971 after setting both browser environment variables. |
| Docs / demo / Skill / migration | Pass at the recorded checkpoint | Canonical reference, live demo, task Skill, M65 migration entry, design contract and evidence. |
| Repository quality | Pass | 68/68 PR checks succeeded on run #49023053971; baseline Release, docs, Skill, link, inventory, token, package-boundary and browser-lab workflows passed. |

**Acceptance state (reconciled 2026-12-23):** implementation, local verification, four-cell Windows browser acceptance and repository CI were completed for the recorded task head. PR #631 has since merged into `bluent-v3` on 2026-12-12; the exact merged PR head is `1bbfdbfa711deb2a7c9907197238a77ce5d9f198`, and the merge commit is `de9b8379df5b02123aac3cd50e48c730ac742c1f`. The final PR head has 13/13 hosted workflows completed successfully. This integration does not constitute a v3 NuGet release; no protected or released branch was modified.


## Final Windows artifact inventory

The committed `browser-windows/` folder contains four exact-SHA reports (`chrome-webassembly-datapager.json`, `chrome-interactiveserver-datapager.json`, `edge-webassembly-datapager.json`, `edge-interactiveserver-datapager.json`) and four captures per cell (`initial`, `320px`, `dark`, `forced-colors`). The JSON `commit` field records the tested synthetic merge SHA; the task branch SHA and Actions run are listed above.


## Merge reconciliation (2026-12-23)

GitHub confirms PR #631 merged into luent-v3 on 2026-12-12. Its final PR head 1bbfdbfa711deb2a7c9907197238a77ce5d9f198 passed 13/13 hosted workflows; merge commit de9b8379df5b02123aac3cd50e48c730ac742c1f. Older review-state descriptions in this evidence log refer to the pre-merge checkpoint and are superseded by this reconciliation. The v3 source remains unreleased as a NuGet package; the existing 2.x package/reference is unchanged.
