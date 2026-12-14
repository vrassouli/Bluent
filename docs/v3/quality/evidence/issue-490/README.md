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

Each job drives real pointer coordinates through CDP and records active/idle transitions, concurrent operations, background-thread notifications, nested/local composition, RTL/Persian labeling, progressbar accessible name and indeterminate value omission, pointer/focus behavior, light/dark Fluent theme-token resolution, reduced-motion one-shot animation, forced-colors system tokens (browser emulation only), and a 320px viewport. JSON and viewport PNG evidence are uploaded as job artifacts. These four jobs are **pending** until the dedicated workflow runs on the pushed PR head.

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

Recorded at this checkpoint: Utilities Release build passes with 0 warnings / 0 errors; focused AppBusyIndicator tests pass 8/8. The production-published Safari InteractiveServer checks above passed at the minimum available 336px viewport; they do not certify WebAssembly, 320px, browser-emulated reduced-motion/forced-colors, native OS contrast or spoken assistive technology.

## Required before Review

- Full Release solution build and test suite.
- Demo.Pages, SSR and WebAssembly host builds.
- Component Lab / family coverage integration compatible with the open #421 workstream.
- Chrome and Edge in WebAssembly and production-published InteractiveServer, including initial busy state, concurrent operations, background events, aria name, RTL, theme, reduced motion, forced colors and narrow viewport. Safari InteractiveServer is already covered above; Safari's current WebDriver environment cannot reach 320px (336px minimum).
- Verify exact runtime behavior of reduced-motion and forced-colors inherited from ProgressBar. Label emulation as browser emulation; do not claim native OS High Contrast from browser media emulation.
- Retain exact-head JSON and screenshot artifacts, then record commit SHA and pass counts here.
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
| Fluent 2 / theme composition | Partial | Uses the existing Fluent-aligned ProgressBar and its theme/motion implementation; no duplicate spinner, color or motion tokens were introduced. Dedicated AppBusyIndicator Penpot boards are present but remain DRAFT. Exact pixel parity and a separate forced-colors/reduced-motion runtime pass are not claimed. |
| RTL / responsive | Pass with limitation | Safari production InteractiveServer validated the RTL Persian accessible name and no horizontal overflow at its narrowest available 336px viewport. Safari WebDriver would not provide a 320px viewport, so 320px is not claimed. |
| Documentation / migration / Skill / inventory | Pass | Canonical v3 reference, design/API contract, API/asset inventory, M74 migration row, task Skill, evidence, `docs/v3/README.md`, `llms.txt`, changelog and compiled public contract updated. Source inventory remains 66 families; public contract audit has 140 types / 855 declared component properties. |
| Full build and tests | Pass | Release solution build: 0 warnings / 0 errors. Full solution tests: 726/726. Inventory unit tests: 20/20. Docs contract, Skills contract, compiled API snapshot and Markdown links pass. |
| Real browser runtime | Partial | Production-published InteractiveServer Safari run passed initial, single, overlapping, background-thread, local placement, RTL, ARIA and 336px narrow viewport cases. Browser interaction was dispatched using page `HTMLElement.click()` because Safari WebDriver coordinate clicks did not trigger the Blazor event in this setup. Chrome/Edge and WebAssembly matrix remains open. |

### Findings and remediation

- **High — counter underflow / unsafe transition publication:** fixed with a single synchronized state transition and guarded unmatched release.
- **High — out-of-order concurrent/reentrant state notifications:** fixed with a serialized notification queue drained outside the counter lock.
- **High — late mount could miss existing busy state:** fixed with additive `IsBusy` snapshot and subscribe-then-read initialization.
- **High — background event could update renderer from the wrong dispatcher:** fixed with `InvokeAsync` and disposal guards.
- **Medium — indeterminate progressbar lacked an accessible name:** fixed with `AriaLabel` and localized English/fa-IR resource fallback.
- **Medium — interactive demo boolean `aria-busy` rendered as an empty attribute:** fixed to explicit `true` / `false` strings and reverified in Safari.
- **Medium — shared showcase was static SSR in the runtime test host:** fixed by adding a production `InteractiveServer` probe route that reuses the same showcase, not a second demo.
- **Residual:** native Windows High Contrast, spoken NVDA/JAWS/VoiceOver/Narrator output, browser-emulated reduced-motion/forced-colors, Chrome/Edge, WebAssembly, physical-pointer input and a 320px viewport have not been verified in this environment. No claim is made for these.

### Review disposition

No unresolved source-level high-severity issue remains in the reviewed scope. This issue is **not advanced to Review** while the independent #421 component coverage/demo gate remains open and the broader Chrome/Edge/WebAssembly matrix is outstanding. Keep #490 at `In progress`; retain the DRAFT PR against `bluent-v3` as the reviewable implementation checkpoint. Do not mark #421 Done, do not mark #490 Done, and do not merge/publish to 2.x.
