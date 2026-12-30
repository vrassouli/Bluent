# Bluent v3 Gauge — Issue #487

> Implementation and acceptance evidence merged into bluent-v3 by PR #660. Delegated AI design review, native Windows 11 High Contrast, and NVDA Browse Mode/Speech Viewer checks are accepted for the tested scope. Gauge v3 remains unreleased; do not apply this Skill to a stable 2.x consumer checkout.

## Sources of truth

- Issue: https://github.com/vrassouli/Bluent/issues/487
- Canonical reference: `docs/v3/components/gauge.md`
- Design/API contract: `docs/v3/design/GAUGE-DESIGN-AND-API-CONTRACT.md`
- API/asset inventory: `docs/v3/design/GAUGE-API-ASSET-INVENTORY.md`
- Migration: `docs/v3/design/MIGRATION-IMPACT-LEDGER.md`, M76
- Evidence: `docs/v3/quality/evidence/issue-487/README.md`
- Review record: `docs/v3/quality/reviews/issue-487.md`
- Owned Penpot: Bluent v3 Design System, Page 95, `1af586cb-2d33-8029-8009-177962d58f87`
- Boards: anatomy `cc9c0965-9d7a-8047-8009-18b31d71ade7`; visual states `cc9c0965-9d7a-8047-8009-18b3212c08dd`; accessibility/lifecycle `cc9c0965-9d7a-8047-8009-18b325cb6e49`
- Source component: `src/Bluent.UI.Charts/Components/Gauge.cs`
- JS interop: `src/Bluent.UI.Charts/Interops/GaugeInterop.cs`
- TypeScript adapter: `src/Bluent.UI.Charts.Scripts/src/SvgGauge.ts`
- Demo: `/components/charts`, `src/Bluent.UI.Demo.Pages/Pages/Components/DynamicGaugeBuilder.razor`
- Focused tests: `tests/RegexSampleGeneratorTest/GaugeRenderSemanticsTests.cs`
- InteractiveServer fixture/probe: `src/Bluent.UI.Demo.SSR/Components/Pages/GaugeInteractiveServerProbe.razor`, `scripts/quality/probe_v3_gauge_server.mjs`

- Reviewed implementation source head: ac784ec18eb31eb178ba48adc638f7be3b7eba71; merged by PR #660 into bluent-v3 as e6c8f7f1546efc507732825837380ccd749e36bf.
- Acceptance evidence and native QA harness: docs/v3/quality/evidence/issue-487/README.md, scripts/quality/run_v3_gauge_native_highcontrast.ps1, and scripts/quality/run_v3_gauge_nvda.ps1.

## Workflow and branch isolation

Implementation is integrated into bluent-v3 by PR #660. The follow-up acceptance/evidence changes are made on v3/issue-487-acceptance, based on bluent-v3, and target bluent-v3 only. Never merge/cherry-pick/publish v3 work to Dev, main, stable branches or 2.x packages. Keep Project #5 Status aligned with the actual workflow: Done only after evidence and integration are accepted.

## Public API and boundaries

Gauge remains the standalone `Bluent.UI.Charts` SVG extension from `svg-gauge`, not Chart.js and not a child of Chart. Preserve all 15 direct public parameters exactly:
`FormatValue`, `StartAngle`, `EndAngle`, `Radius`, `Min`, `Max`, `HideValue`, `GaugeClass`, `DialClass`, `ValueDialClass`, `ValueClass`, `ViewBox`, `Colors`, `Value`, `DisableAnimation`.

No `ValueChanged` or two-way `@bind-Value` contract exists. Do not add a direct public API without a separately approved issue. The shared Bluent base owns `Id`, `Class`, `Style`, `AdditionalAttributes` and inherited Tooltip behavior.

## Runtime architecture

- The SVG library supports value updates but does not expose a live options setter. For configuration changes, dispose the adapter's observers/media listeners and rebuild only its SVG-owned child subtree; keep the Blazor host element, accessible name and other host attributes.
- Value-only changes reuse the existing instance and apply the existing `DisableAnimation` policy.
- Blazor owns `role=meter`, finite range attributes and clamped `aria-valuenow`. The JS adapter clamps every finite incoming value to the Min/Max interval before passing it to both `svg-gauge` and `FormatValue`, keeping visible SVG text and host `aria-valuetext` consistent without mutating the caller model. Consumers must provide an accessible name via `aria-label` or `aria-labelledby`.
- The SVG itself is decorative (`aria-hidden=true`, `focusable=false`). Gauge is read-only, not a slider and not a keyboard stop.
- Asynchronous `FormatValue` responses must be request-versioned so stale replies cannot overwrite a newer value/reconfiguration or a disposed component; a resolved label is reflected via host `aria-valuetext`.
- Validate finite `Min`, `Max`, `Value`, `Max > Min`, `StartAngle > EndAngle` (required by the existing `svg-gauge` dependency), positive `Radius`, finite threshold keys, and non-empty CSS colors. `CSS.supports("stroke", color)` rejects unsupported CSS stroke values and a wholly-invalid map falls back to the Fluent defaults.
- In Forced Colors, use system `CanvasText` for neutral track/text and `Highlight` for the value arc. When the preference turns off, re-evaluate the current value against the caller's threshold map and restore that threshold color. The value arc keeps Highlight during value changes while Forced Colors is active.
- `prefers-reduced-motion: reduce` takes the non-animated `setValue` path even when the Blazor caller allows animation.
- Default SVG presentation uses a 270° track (135° to 45°), a 9-unit `stroke-width` for both paths and `stroke-linecap=round` on the value arc; this scales proportionally with the SVG viewBox/host. The 72% design specimen therefore occupies 194.4° of the 270° dial. Consumer classes remain styling hooks.
- Default colors use existing Bluent tokens: `--colorPaletteGreenBorder2`, `--colorPaletteMarigoldBorder2`, `--colorPaletteDarkOrangeBorder2`, `--colorPaletteRedBorder2`; neutral dial/text/font use `--colorNeutralStroke2`, `--colorNeutralForeground1`, `--fontFamilyBase`. Explicit caller `Colors` remain authoritative.
- Dispose MutationObserver and media-query subscriptions on reconfiguration and component disposal. Handle JSDisconnectedException during InteractiveServer disposal.
- Static SSR/prerender only renders the named semantic meter host; SVG creation requires interactive JS interop.

## Demo requirements

The Chart showcase contains a dynamic Gauge builder for all existing configuration parameters, formatter modes, threshold-color presets, value updates (including out-of-range values for clamp demonstrations), HideValue, DisableAnimation, and a Dark/RTL specimen. Keep controls demo-only; do not add sample-specific component API. The SSR demo also contains a dedicated InteractiveServer compatibility fixture for real circuit and JS-interoperability acceptance; it is a test route, not a second consumer API/demo page.

## Validation

From the repository root:

```powershell
npm run build --prefix src/Bluent.UI.Charts.Scripts
npm audit --prefix src/Bluent.UI.Charts.Scripts
dotnet build src/Bluent.UI.Charts/Bluent.UI.Charts.csproj --configuration Release --no-restore -warnaserror
dotnet build src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj --configuration Release --no-restore -warnaserror
dotnet build src/Bluent.UI.Demo.SSR/Bluent.UI.Demo.SSR.csproj --configuration Release --no-restore -warnaserror
dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter FullyQualifiedName~GaugeRenderSemanticsTests
dotnet build Bluent.sln --configuration Release --no-restore -warnaserror
dotnet test Bluent.sln --configuration Release --no-build --no-restore
node --check scripts/quality/probe_v3_gauge.mjs
node --check scripts/quality/probe_v3_gauge_server.mjs
python scripts/quality/check_v3_docs_contract.py
python scripts/quality/check_v3_skill_contract.py
python scripts/quality/check_markdown_links.py
git diff --check
```

Run the Edge WebAssembly matrix with `node scripts/quality/probe_v3_gauge.mjs http://localhost:5016`. For InteractiveServer, publish `src/Bluent.UI.Demo.SSR`, run the published host from its publish folder, and execute `node scripts/quality/probe_v3_gauge_server.mjs http://127.0.0.1:5089`. The latter verifies circuit hydration, post-hydration SVG creation, a server event updating the value and accessible formatter, and navigation/disposal. Local renderer/source-contract tests do not prove browser behavior. Browser-emulated Forced Colors is not native Windows Contrast Themes; accessibility-tree/browser checks do not prove spoken Narrator/NVDA/VoiceOver output. Never claim unrun native AT or pixel-diff acceptance.
## Design and native accessibility acceptance

The three editable Page 95 boards were reviewed/exported and labelled AI REVIEWED · DESIGN ACCEPTED (DELEGATED). A named Penpot file version was saved at revision 1314 (Gauge #487 — AI reviewed design accepted (delegated), 2026-12-15). This is delegated AI design acceptance, not human designer sign-off or pixel-diff certification.

Native Windows 11 High Contrast + headed Edge + production InteractiveServer passed 8/8. NVDA 2026.3.2 Browse Mode/Speech Viewer + headed Edge + production InteractiveServer passed 6/6, reading Server CPU utilization with 42 percent and after update 52 percent. NVDA utters the semantic role as progress bar; the OS/UIA localized type reports meter. Narrator and VoiceOver have not been tested. Evidence is under docs/v3/quality/evidence/issue-487/native-windows-high-contrast/ and native-nvda/.

The High Contrast runner restores the original OS state exactly and uses only an isolated Edge profile. The NVDA runner uses an isolated NVDA configuration, refuses to take over an existing running NVDA session, and cleans up its own temporary processes.

## Native Windows and NVDA acceptance runners

Run from the repository root on Windows 11 with Microsoft Edge installed:

    powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts/quality/run_v3_gauge_native_highcontrast.ps1
    powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts/quality/run_v3_gauge_nvda.ps1

The native High Contrast runner enables a native OS scheme only for the test window, then restores the previous flags and scheme exactly. The NVDA runner starts an isolated profile and Speech Viewer; it refuses to take over a real existing NVDA session. Both runners use a production-published InteractiveServer host and an isolated headed Edge profile. Inspect the retained JSON, transcript and PNG evidence after execution.
