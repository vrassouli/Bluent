# Issue #490 — AppBusyIndicator verification evidence

Issue: https://github.com/vrassouli/Bluent/issues/490
Task branch: `v3/issue-490-appbusyindicator` → `bluent-v3`
Status: implementation in progress; unreleased.

## Design provenance

The editable design is in the owned Penpot file **Bluent v3 Design System** (`b64f6665-c9ab-80b5-8008-c4ac99d9d000`), page `98 · AppBusyIndicator anatomy, behavior & accessibility · #490` (`cc9c0965-9d7a-8047-8009-181bab1bb890`). It contains three boards:

- `cc9c0965-9d7a-8047-8009-181bdad83006` — app shell anatomy.
- `cc9c0965-9d7a-8047-8009-181bdc1cf523` — placement, themes and direction.
- `cc9c0965-9d7a-8047-8009-181bddc8cf27` — accessibility, service and lifecycle.

All three remain DRAFT. This is an editable engineering design, not an independent human sign-off or pixel-diff certification.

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

## Required before Review

- Full Release solution build and test suite.
- Demo.Pages, SSR and WebAssembly host builds.
- Component Lab / family coverage integration compatible with the open #421 workstream.
- Exact-head hosted Chrome and Edge in WebAssembly and production-published InteractiveServer are complete on `34b7591bd4d7f8778bdbe161ecd50550b27f927b`: four cells, 22/22 each. JSON and screenshots are retained in the linked GitHub Actions artifacts above. Chrome local and Safari InteractiveServer evidence is also retained; Safari’s WebDriver environment cannot reach 320px (336px minimum).
- Keep browser-emulation evidence distinct from native OS High Contrast and spoken assistive technology; these native OS/AT checks remain unclaimed.
- AI-performed code/design/accessibility review with findings and fixes. Do not claim native Windows Contrast Themes, spoken Narrator/NVDA/VoiceOver or independent human designer acceptance unless actually performed.

## Release and workflow boundary

All work remains on the task branch and PR base `bluent-v3` only. Do not merge to `Dev` / `main`, publish stable NuGet, release or deploy. #421 remains its own open coverage dependency and is not changed by this issue.

## Delegated AI technical review — 2026-12-14

Review type: **AI-performed delegated review** of source, API, design record, documentation, tests and a production-published Safari InteractiveServer run. This is not an independent human approval or sign-off.

### Criteria reviewed

| Area | Result | Evidence / boundary |
|---|---|---|
| Existing public API and compatibility | Pass | `Style`, `StatusChanged`, `SetBusy()`, `SetIdeal()` and event args retained. Compiled contract comparison found no public type additions/removals or shared-base changes; only additive `AriaLabel` on AppBusyIndicator. `IBusyIndicator.IsBusy` uses a default interface implementation for source compatibility. |
| Aggregate service state | Pass | Unmatched release is ignored; only 0↔1 edges notify; callbacks run outside the lock; pending transitions are FIFO under concurrent/reentrant calls. Eight focused tests include 2,000 parallel acquire/release pairs. |
| Blazor lifecycle and threading | Pass | Subscribe-then-snapshot initial state; background events marshal through `InvokeAsync`; disposal unsubscribes and ignores late callbacks. Focused renderer tests pass. |
| Semantics and accessible name | Pass | Existing indeterminate ProgressBar retains progressbar semantics without `aria-valuenow`; `AriaLabel` or localized English/fa-IR name is supplied. Host owns explicit `aria-busy`, task announcements and result/error semantics. Safari DOM checks also verified no focus stop and pointer-through wrapper. |
| Fluent 2 / theme composition | Partial | Uses the existing Fluent-aligned ProgressBar and its theme/motion implementation; no duplicate spinner, color or motion tokens were introduced. Chrome browser-emulated reduced-motion/forced-colors checks pass in both render modes. Dedicated AppBusyIndicator Penpot boards remain DRAFT; exact pixel parity and native Contrast Themes are not claimed. |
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

### Review disposition

No unresolved source-level high-severity issue remains in the reviewed scope. The exact-head hosted Chrome/Edge matrix is complete (88/88); however this issue is **not advanced to Review** while the independent #421 component coverage/demo gate remains open and human design review / native assistive-technology boundaries remain outstanding. Keep #490 at `In progress`; retain the DRAFT PR against `bluent-v3` as the reviewable implementation checkpoint. Do not mark #421 Done, do not mark #490 Done, and do not merge/publish to 2.x.
