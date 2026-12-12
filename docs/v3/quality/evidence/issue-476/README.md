# DataPager #476 — implementation and acceptance evidence

> Status: **In progress / unreleased** on `v3/issue-476-datapager`. This record distinguishes locally executed evidence, observed hosted CI, and the still-required final-head run. It does not claim final acceptance or human sign-off.

## Scope and provenance

- Issue: [#476 — DataPager](https://github.com/vrassouli/Bluent/issues/476)
- Base: `bluent-v3`; task branch: `v3/issue-476-datapager`
- PR: [#631](https://github.com/vrassouli/Bluent/pull/631), currently Draft, targeting `bluent-v3`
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

## Hosted CI findings and remediation

The previous Windows run [#49016427186](https://github.com/vrassouli/Bluent/actions/runs/49016427186) ran on the PR's synthetic merge commit `d27f1703e23857efb4f6049156da1f5f9c2a3732`:

- DataPager Chrome/WebAssembly and Edge/WebAssembly cells passed.
- Both DataPager production `InteractiveServer` cells hit the probe's 15-second event wait. The retained failure artifacts show the page had subsequently advanced to `Current page: 11 of 200`; there were no console errors, uncaught runtime exceptions or failed resources. The probe now allows 60 seconds for `InteractiveServer` interactions while retaining 15 seconds for WebAssembly.
- The separate general Chrome/Edge × Server/WASM compatibility cells failed before browser execution because the workflow set `BLUENT_BROWSER_PATH` while `probe_v3_compatibility_runtime.mjs` requires `CHROME_PATH`. The general browser-selection step now writes both variables.

The first exact-head run [#49022327628](https://github.com/vrassouli/Bluent/actions/runs/49022327628) verified the timing fix: Chrome/InteractiveServer passed all functional, keyboard, URL, RTL, responsive, theme and AX checks (including live state transitions to pages 11 and 12) but failed the final network assertion because the CSS file was absent from the published static-web-assets manifest (HTTP 404). The corrected runner ordering is now locally verified by inspecting the published asset and endpoint manifest; a new exact-head CI run is required.

The prior run is therefore **not** considered a green final matrix. The dedicated DataPager 2×2 and general compatibility 2×2 must both rerun successfully on the final pushed task-branch head. The component stylesheet generator also exposed an incremental-skip issue: an existing `bluent.ui.components.min.css` could remain stale despite source changes. Both DataPager runners now remove only that generated output, build `Bluent.UI` as a separate Release step, assert the CSS was regenerated, and only then build/publish the host. This ordering makes the file visible before Static Web Assets computes its manifest. A local production publish was inspected and contains `wwwroot/_content/Bluent.UI/bluent.ui.components.min.css` (187,769 bytes) plus the theme stylesheet.

## Design, accessibility and evidence limits

- Penpot provides the editable anatomy/API, responsive/theme and accessibility/keyboard/lifecycle boards, and implementation parity was reviewed against those decisions.
- Dark theme and forced-colors/reduced-motion media behavior are exercised with browser emulation. This is not native Windows Contrast Themes testing.
- Chromium's accessibility tree was inspected. Spoken screen-reader output, native assistive-technology acceptance, WCAG certification and screenshot pixel-diff certification are not claimed.
- The review is AI-performed; it is not an independent human maintainer approval or designer sign-off.

## Isolation and counting

- Dedicated #476 evidence is **not** a nineteenth Component Lab representative pilot. Shared #421 counters remain 18 representative specimens, 16 browser-backed samples and 0 accepted families.
- No `Dev`, `main`, stable/2.x source, package, NuGet release or deployment was changed.
- PR [#631](https://github.com/vrassouli/Bluent/pull/631) remains Draft and issue #476 remains In progress until both hosted matrices and exact-head evidence are green and the PR is ready for acceptance. Do not mark Done until the accepted PR has actually merged into `bluent-v3`.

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
| WebAssembly live interactions | Pass locally and hosted partial matrix | Local Chrome 23/23; hosted Chrome/Edge WebAssembly cells passed on the previous synthetic merge run. Final-head CI pending. |
| Production InteractiveServer live circuit | Pass locally; hosted rerun pending | Local Chrome 23/23. Previous hosted cells timed out at the old 15-second test threshold although the captured page state subsequently advanced; fixed to 60 seconds. |
| Generic compatibility matrix | Rerun pending | Corrected `CHROME_PATH`/`BLUENT_BROWSER_PATH` workflow environment mismatch. |
| Docs / demo / Skill / migration | Pass at the recorded checkpoint | Canonical reference, live demo, task Skill, M65 migration entry, design contract and evidence. |
| Repository quality | Pass at the recorded checkpoint | Docs/Skill/link/inventory/Component Lab checks and `git diff --check`; rerun after final edits. |

**Acceptance state:** implementation and local verification are complete; hosted final-head verification remains outstanding. Issue #476 is not Done and PR #631 is not yet merge-ready. No protected or released branch was modified.
