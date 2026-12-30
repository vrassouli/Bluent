# Bluent v3 AppBusyIndicator — Issue #490

> **Completed and merged into `bluent-v3` via PR #652 on 2026-12-14 (merge commit `a6e726513df9f2d9801c3b73aa4b3d4e0d47c32a`).** Issue #490 is Closed and Project #5 is Done. This remains unreleased v3 work; the existing 2.x AppBusyIndicator reference remains authoritative for released packages.

## Final integration closeout — 2026-12-14

- Issue #490 is Closed; GitHub Project #5 actual Status is Done.
- PR #652 merged into bluent-v3 at 2026-12-14 11:43:15 UTC.
- Final PR head: `358e237ab1c3bbcf9932889ca9171e2872a2b1a5`.
- Merge commit: `a6e726513df9f2d9801c3b73aa4b3d4e0d47c32a`.
- Exact-final-head hosted CI: 13/13 workflows success; Real Compatibility Browsers 30/30 jobs success; AppBusyIndicator Chrome/Edge × InteractiveServer/WebAssembly 22/22 per cell (88/88).
- Hosted Release tests: 726/726; build: 0 warnings / 0 errors; current #424 focused AppBusyIndicator tests: 8/8.
- Safari smoke passed both render modes at its 336px WebDriver floor; 320px Safari is not claimed.
- Page 98 three editable boards have delegated AI engineering acceptance, not independent human designer sign-off or pixel-diff certification.
- Native Windows Contrast Themes and spoken Narrator/NVDA/JAWS/VoiceOver were not performed. Browser forced-colors/reduced-motion are emulation; CDP coordinates are not physical mouse input.
- This is unreleased v3 integration only. #421 wider 66-family coverage remains separate and In progress.

## Sources of truth

- Issue: https://github.com/vrassouli/Bluent/issues/490
- Canonical v3 reference: `docs/v3/components/app-busy-indicator.md`
- Design/API contract: `docs/v3/design/APPBUSYINDICATOR-DESIGN-AND-API-CONTRACT.md`
- API/asset inventory: `docs/v3/design/APPBUSYINDICATOR-API-ASSET-INVENTORY.md`
- Migration: `docs/v3/design/MIGRATION-IMPACT-LEDGER.md`, M127
- Evidence: `docs/v3/quality/evidence/issue-490/README.md`
- Owned Penpot: **Bluent v3 Design System**, file `b64f6665-c9ab-80b5-8008-c4ac99d9d000`, page `cc9c0965-9d7a-8047-8009-181bab1bb890`; boards `cc9c0965-9d7a-8047-8009-181bdad83006`, `cc9c0965-9d7a-8047-8009-181bdc1cf523`, `cc9c0965-9d7a-8047-8009-181bddc8cf27`. All three boards carry **AI REVIEWED · ENGINEERING ACCEPTED (DELEGATED)**. The shell-anatomy board was visually exported and inspected; the other two were inspected via Penpot shape/text/geometry readback because their export endpoint returned blank canvases. All 13 progress track/active/highlight shapes were corrected to the existing ProgressBar Large 4px height. No pixel-diff or independent human designer sign-off is claimed.
- Component source: `src/Bluent.UI.Utilities/AppBusyIndicator.razor(.cs)`.
- Service: `src/Bluent.UI.Utilities/Abstractions/IBusyIndicator.cs`, `src/Bluent.UI.Utilities/Services/BusyIndicator.cs`.
- Existing visual primitive: `src/Bluent.UI/Components/ProgressBarComponent/`.
- Demo: `/components/app-busy-indicators`, `src/Bluent.UI.Demo.Pages/Pages/Components/AppBusyIndicators.razor`; production InteractiveServer probe `/compatibility/app-busy-indicators-server`, `src/Bluent.UI.Demo.SSR/Components/Pages/AppBusyIndicatorsServerProbe.razor`.
- Tests: `tests/RegexSampleGeneratorTest/AppBusyIndicatorTests.cs`.

## Public API and compatibility

- Preserve `AppBusyIndicator.Style` and the `IBusyIndicator.StatusChanged`, `SetBusy()` and historically spelled `SetIdeal()` members.
- Add `AppBusyIndicator.AriaLabel : string?`; pass the accessible name to the nested indeterminate ProgressBar. If absent/whitespace, use localized `ApplicationBusy` (`en` fallback and `fa-IR`).
- Add `IBusyIndicator.IsBusy` as a default interface property with default value `false`. Existing custom implementations need not implement it, but should override it if they need correct initial snapshot synchronization.
- The built-in `BusyIndicator` remains internal and reference-counted. Only publish `0 → 1` and `1 → 0` transitions. Ignore unmatched releases at zero. Preserve FIFO delivery for concurrent and reentrant callers; do not invoke subscribers under the lock.
- Do not rename `SetIdeal`, add operation ids, cancellation, delays, timeout, percentages, fullscreen overlay or task ownership APIs.

## Semantics and lifecycle

- This is a non-modal top-edge progress signal; no backdrop, content lock or focus movement.
- The ProgressBar uses `role=progressbar` and receives `aria-label`. Indeterminate state must not expose `aria-valuenow`.
- The host/application owns `aria-busy`, status/live announcements, errors and completion. Do not add a live region to AppBusyIndicator.
- Subscribe before reading the initial `IsBusy` snapshot. Marshal state-driven renders with `InvokeAsync`. Unsubscribe and ignore late callbacks after disposal.
- The default Style is `position: absolute; inset-inline: 0; inset-block-start: 0;`; the host establishes the containing block. Preserve caller-supplied Style.
- No JavaScript or component-owned timer exists. Dark mode, forced colors and reduced motion are delegated to the existing ProgressBar.

## Verification

```bash
dotnet build src/Bluent.UI.Utilities/Bluent.UI.Utilities.csproj --configuration Release --no-restore -warnaserror
dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter FullyQualifiedName~AppBusyIndicatorTests
dotnet build src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj --configuration Release --no-restore -warnaserror
dotnet build src/Bluent.UI.Demo.SSR/Bluent.UI.Demo.SSR.csproj --configuration Release --no-restore -warnaserror
dotnet build Bluent.sln --configuration Release --no-restore -warnaserror
dotnet test Bluent.sln --configuration Release --no-build --no-restore
python scripts/quality/check_v3_docs_contract.py
python scripts/quality/check_v3_skill_contract.py
python scripts/quality/check_markdown_links.py
```

Run the dedicated 2×2 real-browser matrix using `scripts/quality/run_v3_appbusyindicator_acceptance.ps1` (workflow: `.github/workflows/v3-compatibility-browsers.yml`, job `app-busy-indicator-490`). Its static probe guard is `python -m unittest discover -s scripts/quality -p test_v3_appbusyindicator_acceptance.py -v`. The matrix covers Chrome/Edge × production-published InteractiveServer/WebAssembly for initial state, overlapping/background operations, nested/local composition, ARIA/AX tree, LTR/RTL, light/dark theme tokens, reduced motion, browser-emulated forced-colors and a 320px viewport. Record exact SHA/results in `docs/v3/quality/evidence/issue-490/README.md`. HtmlRenderer and browser emulation do not prove native Windows Contrast Themes or spoken screen-reader acceptance.

## Delegated review checkpoint — 2026-12-14 (historical, superseded by final merge)

- Source/API/lifecycle/accessibility/design review is complete for the scope of Issue #490; no unresolved source-level high-severity finding remains.
- Exact tested head: `c1173caa508ae0c62cdd9c10941451f18cbf1a90`; hosted run #49250702331 passed 30/30 jobs, including Chrome/Edge × InteractiveServer/WebAssembly AppBusyIndicator 22/22 per cell (88/88). See the evidence README for retained JSON/PNG artifact links.
- At that checkpoint, Project #5 was Review while PR #652 was open. The final integration state is recorded below. #421 wider 66-family coverage remains separate and was not changed by this issue.
- Browser forced-colors/reduced-motion are emulated; CDP coordinates are not physical mouse input; Safari WebDriver viewport floor is 336px; native OS Contrast Themes and spoken assistive technology are not claimed.

## Release boundary

Task branch `v3/issue-490-appbusyindicator`; PR base `bluent-v3` only. Do not change stable `Dev` / `main`, 2.x docs/assets, publish NuGet, release or deploy. #421 remains a distinct demo/coverage workstream; do not mark it Done or silently absorb it into #490.
