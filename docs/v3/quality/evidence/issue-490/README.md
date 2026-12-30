# Issue #490 — AppBusyIndicator verification evidence

Issue: https://github.com/vrassouli/Bluent/issues/490
Task branch: `v3/issue-490-appbusyindicator` → `bluent-v3`
Status: implementation and delegated engineering review complete; ready for Review; unreleased.

## Design provenance

The editable design is in the owned Penpot file **Bluent v3 Design System** (`b64f6665-c9ab-80b5-8008-c4ac99d9d000`), page `98 · AppBusyIndicator anatomy, behavior & accessibility · #490` (`cc9c0965-9d7a-8047-8009-181bab1bb890`). It contains three boards:

- `cc9c0965-9d7a-8047-8009-181bdad83006` — app shell anatomy.
- `cc9c0965-9d7a-8047-8009-181bdc1cf523` — placement, themes and direction.
- `cc9c0965-9d7a-8047-8009-181bddc8cf27` — accessibility, service and lifecycle.

All three boards were reviewed in the owned Penpot file and now carry **AI REVIEWED · ENGINEERING ACCEPTED (DELEGATED)**. The shell-anatomy board was exported and visually inspected. The placement/theme/RTL and accessibility/lifecycle boards were inspected through live Penpot shape/text/geometry readback; Penpot export returned blank canvases for those two moved artboards, so no pixel-diff or full raster-review claim is made. A 2–6px bar-height mismatch was found and corrected: all 13 track/active/highlight shapes across the three boards now use the existing ProgressBar Large 4px track height. This is delegated AI engineering/design acceptance, not independent human designer sign-off or pixel-diff certification.

## Source-level findings addressed

| Finding | Change |
|---|---|
| `SetIdeal()` could underflow the reference count | Unmatched release at zero is ignored |
| `Interlocked` count reads were separated from transition checks | A single lock owns state transitions |
| Concurrent/reentrant notifications could be reordered | Edge notifications are queued and drained serially outside the lock |
| Late subscribers missed an already active operation | Additive `IBusyIndicator.IsBusy` default property and subscribe-then-snapshot initialization |
| Background service events called `StateHasChanged` directly | Event handler marshals through `InvokeAsync` |
| Disposed components could receive queued callbacks | Event subscription is removed and late callbacks are ignored |
| Nested indeterminate progressbar had no accessible name | `AriaLabel` plus English / fa-IR localized fallback |

Production-published InteractiveServer reuses this exact showcase at `/compatibility/app-busy-indicators-server` through `src/Bluent.UI.Demo.SSR/Components/Pages/AppBusyIndicatorsServerProbe.razor`. The regular `/components/app-busy-indicators` page remains the shared showcase route; the explicit compatibility route is used for runtime acceptance.

### Production-published Chrome runtime — passed locally in both render modes

- Browser: Chrome `159.0.8154.58` (headless CDP), macOS `27.2.1` (Product Build `26B131`).
- Host: current Release `dotnet publish` output for `Bluent.UI.Demo.SSR`, launched in `Production` from the publish directory at `http://127.0.0.1:5184` so the shipped static-web-assets CSS is loaded.
- Routes: `/compatibility/app-busy-indicators-server` (`InteractiveServer`) and `/compatibility/app-busy-indicators-wasm` (`WebAssembly`); both use the same production showcase.
- Result: **22/22 assertions passed in InteractiveServer and 22/22 in WebAssembly**. Both JSON summaries are retained in `chrome-local/`.
- Coverage: idle/active transitions, accessibility tree name, explicit `aria-busy`, overlapping operations, background-thread notifications, local composition, RTL/Persian labeling, light/dark Fluent colors, reduced-motion one-shot behavior, forced-colors system outline and actual system `Highlight` color, 320px viewport without horizontal overflow, zero console errors and zero uncaught runtime exceptions.
- CDP pointer-coordinate events drove the actual showcase controls. The 320px screenshots are retained for both render modes; active-state screenshots are also retained.
- Forced-colors and reduced-motion are Chromium media emulation, not native macOS/Windows Contrast Themes. This does not claim spoken screen-reader acceptance or native OS contrast certification.

### Production-published Safari runtime — passed with viewport limitation

- Browser: Safari 27.2 (`safaridriver` 27.2), macOS 27.2.1 (Product Build 26B131).
- Host: `dotnet publish` output for `Bluent.UI.Demo.SSR`, run locally at `http://127.0.0.1:5190`.
- Route: `/compatibility/app-busy-indicators-server`, `InteractiveServer` render mode, ready marker observed before interaction.
- Screenshot: [`safari-interactive-server-busy.png`](safari-interactive-server-busy.png), captured while the indeterminate progressbar was active (1600×1200 PNG).
- Verified in the actual browser DOM: idle initial state; one operation shows/hides one named indeterminate progressbar; `aria-busy` is the explicit string `true` while active and `false` after completion; the progressbar has no `aria-valuenow`, no focus stop (`tabIndex = -1`) and its host has `pointer-events: none`; overlapping 1.4s/2.8s operations keep the bar visible after the shorter operation completes and hide it only after the longer operation; a `Task.Run` background-thread event updates the UI; a local positioned host composes two indicators; the RTL example uses the Persian accessible name; the narrowest Safari WebDriver window reached a 336px viewport with `scrollWidth == innerWidth`.
- Interaction was dispatched with the page's native `HTMLElement.click()` because Safari WebDriver's coordinate-click did not trigger the Blazor event in this setup. This is a DOM-dispatched browser test, not a physical pointer test.
- Limitation: this Safari/WebDriver setup enforces a minimum inner viewport of 336px. A requested 320px window remained 336px, so **320px is not claimed as tested**. Browser `prefers-reduced-motion` and `forced-colors` were not activated in this run. Native OS High Contrast and spoken screen-reader output were not tested.


### Dedicated hosted browser matrix

The repository now has an Issue #490-only hosted browser matrix in `.github/workflows/v3-compatibility-browsers.yml`, using the actual shared showcase and a production-published SSR host. It runs four independent jobs: **Chrome / InteractiveServer**, **Chrome / WebAssembly**, **Edge / InteractiveServer**, and **Edge / WebAssembly**. Routes are `/compatibility/app-busy-indicators-server` and `/compatibility/app-busy-indicators-wasm`.

Each job drives real pointer coordinates through CDP and records active/idle transitions, concurrent operations, background-thread notifications, nested/local composition, RTL/Persian labeling, progressbar accessible name and indeterminate value omission, pointer/focus behavior, light/dark Fluent theme-token resolution, reduced-motion one-shot animation, forced-colors system tokens (browser emulation only), and a 320px viewport. JSON and viewport PNG evidence are uploaded as job artifacts. The previous hosted run on head `090716d1` exposed the inherited ProgressBar selector-specificity defect in all four cells. After the SCSS and shipped CSS correction, the complete matrix passed on exact head `34b7591bd4d7f8778bdbe161ecd50550b27f927b`: **22/22 assertions in every cell, 88/88 total, zero failures**.

| Hosted browser cell | Browser version | Result | Retained artifact |
|---|---:|---:|---|
| Chrome / InteractiveServer | `158.0.8127.108` | **22/22** | [JSON + PNGs](https://github.com/vrassouli/Bluent/actions/runs/49248614845/artifacts/16732662398) |
| Chrome / WebAssembly | `158.0.8127.108` | **22/22** | [JSON + PNGs](https://github.com/vrassouli/Bluent/actions/runs/49248614845/artifacts/16732427560) |
| Edge / InteractiveServer | `158.0.4370.61` | **22/22** | [JSON + PNGs](https://github.com/vrassouli/Bluent/actions/runs/49248614845/artifacts/16733221644) |
| Edge / WebAssembly | `158.0.4370.61` | **22/22** | [JSON + PNGs](https://github.com/vrassouli/Bluent/actions/runs/49248614845/artifacts/16732627695) |

All four jobs use the Production-published SSR host on Windows Server 2025. Forced-colors and reduced-motion are Chromium/Edge media emulation only, not native OS Contrast Themes or assistive-technology certification.

The shared #425 Chrome/WebAssembly job on head `442a0a8b` separately reported **79/79 Blazor assertions passed** and then failed during the native zoom runner's cleanup: `spawnSync powershell.exe ETIMEDOUT`. That is a harness cleanup failure after the assertions, not a component assertion failure; the overall job remains red and is not counted as a pass. The dedicated matrix avoids the site-zoom cleanup runner and launches a headless browser with a unique per-job profile.

## Current automated evidence

The focused `AppBusyIndicatorTests` suite currently covers:

1. Aggregate transitions only at 0↔1 boundaries.
2. Unmatched releases do not underflow or emit events.
3. Reentrant subscribers preserve notification order.
4. 2,000 parallel acquire/release pairs remain balanced with ordered edge events.
5. Existing custom interface implementations can omit the additive default `IsBusy` property.
6. Initial busy state renders and uses the Persian `fa-IR` accessible name.
7. `AriaLabel` and the existing `Style` parameter are retained.
8. Background-thread state changes are marshalled through the renderer.

Commands run:

```bash
dotnet build src/Bluent.UI.Utilities/Bluent.UI.Utilities.csproj --configuration Release --no-restore -warnaserror
dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --filter FullyQualifiedName~AppBusyIndicatorTests --no-restore
```

Recorded at this checkpoint: full Release solution build passes with **0 warnings / 0 errors** and full solution tests pass **726/726**; focused AppBusyIndicator tests pass 8/8; AppBusyIndicator browser source-acceptance tests pass 6/6; compiled public-contract tests pass 26/26; additive API ledger tests pass 8/8; Component Lab acceptance tests pass 15/15; public inventory tests pass 20/20. Production-published hosted Chrome/Edge checks pass **88/88 across all four render-mode/browser cells**; local Chrome also passes 22/22 in both render modes, including browser-emulated reduced-motion/forced-colors and a 320px viewport. Safari InteractiveServer also passed at its minimum available 336px viewport. These results do not certify native OS contrast themes or spoken assistive technology.


### Exact-head hosted CI — 2026-12-14

The final pre-review implementation/documentation head `c1173caa508ae0c62cdd9c10941451f18cbf1a90` passed [Bluent v3 Real Compatibility Browsers run #555](https://github.com/vrassouli/Bluent/actions/runs/49250702331): **30/30 jobs successful**, zero failures/cancellations. The dedicated AppBusyIndicator matrix passed **22/22 in each of four cells (88/88)**; all four JSON summaries were downloaded and independently inspected (`failed=0`, no console errors or uncaught page exceptions). Forced-colors verified the emulated system `Highlight` against the actual progress segment with the gradient removed; each narrow viewport reports `documentWidth=320`.

| Browser cell | Result | Exact-head artifact |
|---|---:|---|
| Chrome / InteractiveServer | **22/22** | [JSON + PNG](https://github.com/vrassouli/Bluent/actions/runs/49250702331/artifacts/16733179811) |
| Chrome / WebAssembly | **22/22** | [JSON + PNG](https://github.com/vrassouli/Bluent/actions/runs/49250702331/artifacts/16734503288) |
| Edge / InteractiveServer | **22/22** | [JSON + PNG](https://github.com/vrassouli/Bluent/actions/runs/49250702331/artifacts/16735222551) |
| Edge / WebAssembly | **22/22** | [JSON + PNG](https://github.com/vrassouli/Bluent/actions/runs/49250702331/artifacts/16735300986) |

## Historical Review readiness checkpoint — 2026-12-14 (superseded by final merge)

At the pre-merge checkpoint, the Review gate was satisfied for this component task: the PR targets `bluent-v3`, the production showcase and compatibility probes are present, API/docs/Skill/migration/inventory records are linked, the delegated AI source/API/accessibility/design review is recorded below, and exact-head hosted CI is fully green. The reusable Component Lab platform prerequisite from #421 was accepted and integrated via PR #551/#557; the separate wider 66-family coverage ledger remains In progress but is **not a blocker** to an individual component moving to Review.

Historical pre-merge evidence was on `c1173caa508ae0c62cdd9c10941451f18cbf1a90`; the final docs-only head `358e237ab1c3bbcf9932889ca9171e2872a2b1a5` has its own fresh 13-workflow hosted run, with 30/30 compatibility jobs successful and all four AppBusyIndicator cells passing 22/22 (88/88).

Residual limits are explicit rather than treated as hidden passes: browser forced-colors/reduced-motion are emulation rather than native OS settings; physical mouse input was not used (CDP pointer coordinates were); no spoken Narrator/NVDA/JAWS/VoiceOver acceptance is claimed; Safari WebDriver bottoms out at 336px and therefore does not prove 320px in Safari. These do not prevent this delegated engineering task from entering Review; they remain recorded scope limitations.

## Release and workflow boundary

PR #652 is merged into `bluent-v3`; this integration remains unreleased v3 work. Do not merge to `Dev` / `main`, publish stable NuGet, create a stable release or deploy without separate maintainer authorization. #421 remains a distinct demo/coverage workstream; it was not changed by #490.

## Delegated AI technical review — 2026-12-14

Review type: **AI-performed delegated review** of source, API, design record, documentation, tests and a production-published Safari InteractiveServer run. This is not an independent human approval or sign-off.

### Criteria reviewed

| Area | Result | Evidence / boundary |
|---|---|---|
| Existing public API and compatibility | Pass | `Style`, `StatusChanged`, `SetBusy()`, `SetIdeal()` and event args retained. Compiled contract comparison found no public type additions/removals or shared-base changes; only additive `AriaLabel` on AppBusyIndicator. `IBusyIndicator.IsBusy` uses a default interface implementation for source compatibility. |
| Aggregate service state | Pass | Unmatched release is ignored; only 0↔1 edges notify; callbacks run outside the lock; pending transitions are FIFO under concurrent/reentrant calls. Eight focused tests include 2,000 parallel acquire/release pairs. |
| Blazor lifecycle and threading | Pass | Subscribe-then-snapshot initial state; background events marshal through `InvokeAsync`; disposal unsubscribes and ignores late callbacks. Focused renderer tests pass. |
| Semantics and accessible name | Pass | Existing indeterminate ProgressBar retains progressbar semantics without `aria-valuenow`; `AriaLabel` or localized English/fa-IR name is supplied. Host owns explicit `aria-busy`, task announcements and result/error semantics. Safari DOM checks also verified no focus stop and pointer-through wrapper. |
| Fluent 2 / theme composition and design parity | Pass (delegated engineering review) | Existing Fluent-aligned ProgressBar, theme/motion behavior and no duplicate token system. Penpot page 98 and all three editable boards were reviewed; all visual tracks were corrected to the existing Large 4px height and marked AI REVIEWED · ENGINEERING ACCEPTED (DELEGATED). Shell board raster export was visually inspected; two moved artboards were checked by structured shape/text/geometry readback because Penpot export returned blank canvases. No pixel-diff or native Contrast Themes claim. |
| RTL / responsive | Pass with limitation | Chrome production-published InteractiveServer and WebAssembly both validated the RTL Persian accessible name and no horizontal overflow at 320px. Safari InteractiveServer also passed at its narrowest available 336px viewport; Safari WebDriver would not provide 320px. |
| Documentation / migration / Skill / inventory | Pass | Canonical v3 reference, design/API contract, API/asset inventory, M74 migration row, task Skill, evidence, `docs/v3/README.md`, `llms.txt`, changelog and compiled public contract updated. Source inventory remains 66 families; public contract audit has 140 types / 855 declared component properties. |
| Full build and tests | Pass | Release solution build: 0 warnings / 0 errors. Full solution tests: 726/726. Inventory unit tests: 20/20. Docs contract, Skills contract, compiled API snapshot and Markdown links pass. |
| Real browser runtime | Pass with boundary | Exact-head Production-published Windows Server 2025 matrix: Chrome 158 and Edge 158, each **22/22** in InteractiveServer and WebAssembly (**88/88 total**), driven with CDP pointer coordinates. Includes emulated reduced-motion/forced-colors and 320px reflow. Safari InteractiveServer smoke also passed at 336px; Safari viewport floor is 336px. Native OS contrast and spoken AT remain unverified. |

### Findings and remediation

- **High — counter underflow / unsafe transition publication:** fixed with a single synchronized state transition and guarded unmatched release.
- **High — out-of-order concurrent/reentrant state notifications:** fixed with a serialized notification queue drained outside the counter lock.
- **High — late mount could miss existing busy state:** fixed with additive `IsBusy` snapshot and subscribe-then-read initialization.
- **High — background event could update renderer from the wrong dispatcher:** fixed with `InvokeAsync` and disposal guards.
- **Medium — indeterminate progressbar lacked an accessible name:** fixed with `AriaLabel` and localized English/fa-IR resource fallback.
- **Medium — interactive demo boolean `aria-busy` rendered as an empty attribute:** fixed to explicit `true` / `false` strings and reverified in Safari.
- **Medium — ProgressBar forced-colors rule lost to the more specific indeterminate gradient selector:** fixed in `_progress-bar.scss`; regenerated compiled and shipped CSS; Chrome verifies the forced-colors bar equals the actual system `Highlight` color with its gradient removed in both render modes.
- **Medium — shared showcase was static SSR in the runtime test host:** fixed by adding a production `InteractiveServer` probe route that reuses the same showcase, not a second demo.
- **Residual:** native Windows/macOS contrast-theme behavior and spoken NVDA/JAWS/VoiceOver/Narrator output have not been verified. Chrome and Edge were tested using CDP pointer-coordinate input (not physical mouse input); Safari’s 336px WebDriver viewport floor still applies. Browser-emulated reduced-motion/forced-colors and 320px reflow are verified in both Chromium browsers/render modes, but are not native OS/AT certification.

### Historical review disposition (pre-merge)

This was the pre-merge disposition on 2026-12-14, when Issue #490 was in Review and PR #652 was still open. It is superseded by the Final merge closeout below: PR #652 has since merged into bluent-v3, Issue #490 is Closed, and Project #5 Status is Done. The wider #421 66-family coverage ledger remains independent and In progress; #490 did not change its scope or metrics.

## Final merge closeout — 2026-12-14

- PR #652 merged into `bluent-v3` at 11:43:15 UTC on 2026-12-14.
- Final PR head: `358e237ab1c3bbcf9932889ca9171e2872a2b1a5`.
- Merge commit: `a6e726513df9f2d9801c3b73aa4b3d4e0d47c32a`.
- Issue #490: Closed. GitHub Project #5 actual Status field: Done.
- Exact-final-head hosted Actions: 13/13 workflows successful. Real Compatibility Browsers: 30/30 jobs successful, including four AppBusyIndicator cells at 22/22 each (88/88 total).
- Hosted Release: 726/726 full solution tests, 0 failed / 0 skipped; Release build 0 warnings / 0 errors.
- Current #424 worktree focused tests: 8/8.
- Safari smoke passed both render modes at 336px minimum viewport; this does not establish 320px Safari support.
- Page 98's three editable Penpot boards have delegated AI engineering acceptance; no independent human designer signature or pixel-diff certification is claimed.
- Native OS Contrast Themes and spoken Narrator/NVDA/JAWS/VoiceOver acceptance were not performed. Browser forced-colors/reduced-motion are emulation, and CDP pointer coordinates are not physical mouse input.
- The v3 implementation is integrated but unreleased. No stable 2.x package/release/deployment was produced. #421's wider 66-family ledger remains separate and In progress.
