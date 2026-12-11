# Bluent v3 Toast — #470 task Skill (unreleased)

> **Implementation and hosted CI pass · forced-colors CSS probe and native Windows High Contrast evidence complete · spoken screen-reader acceptance remains open · no stable v3 release.** This Skill is a retrieval aid for the isolated v3 implementation only. Released 2.x consumers must use the current 2.x consumer Skill and [Toast reference](../../../docs/components/toast.md).

## Sources of truth

1. [Canonical v3 Toast reference](../../../docs/v3/components/toast.md) — source-backed API, behaviors and evidence boundary.
2. [Toast design/API contract](../../../docs/v3/design/TOAST-DESIGN-AND-API-CONTRACT.md) — Figma provenance, Fluent 2 mapping, design draft status and open gates.
3. [Public API and asset inventory](../../../docs/v3/design/TOAST-API-ASSET-INVENTORY.md) — service signatures, parameters, types, icons, CSS tokens and lifecycle source.
4. [Issue #470](https://github.com/vrassouli/Bluent/issues/470) — acceptance criteria and Project #5 status.
5. Editable Figma fallback file **Bluent v3 Design System**, key `JfxkDgSbNr8W0ppUZPQPHc`; draft boards: [anatomy/API](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc?node-id=336-57), [themes/intent/responsive](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc?node-id=336-120), [accessibility/lifecycle](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc?node-id=336-219). Their text was corrected against source, visually rechecked, and marked AI REVIEWED · DESIGN ACCEPTED under delegated task-level review. This accepts the design direction for implementation, not an independent human designer signature or pixel-diff certification.
6. Source: `src/Bluent.UI/Components/ToastComponent/`; service `src/Bluent.UI/Services/ToastService.cs`, interface `src/Bluent.UI/Services/Abstractions/IToastService.cs`, style `src/Bluent.UI/Styles/Components/_toast.scss`.
7. Showcase: `/components/toasts`, `src/Bluent.UI.Demo.Pages/Pages/Components/Toasts.razor`.
8. Tests: `tests/RegexSampleGeneratorTest/ToastRenderSemanticsTests.cs`.
9. Migration: [M60](../../../docs/v3/design/MIGRATION-IMPACT-LEDGER.md).

## Source-backed API rules

- Use `@using Bluent.UI.Components` and `@using Bluent.UI.Services.Abstractions`.
- Register `builder.Services.AddBluentUI()` and render one `<Containers />` in the active interactive layout.
- Normal consumer entry point is `IToastService` with its three existing `ShowAsync` overloads.
- Standard content uses `ShowAsync(string, Action<ToastConfigurator>?)` and the exact methods `SetMessage`, `SetIntend`, `SetDismissTitle`, `SetDuration`, and `SetPlace`.
- The direct component parameters remain `ChildContent`, `Duration`, `Placement`, and `OnClose`; inherited root (`AdditionalAttributes`) and Tooltip parameters remain available. `Toast.Close(dynamic? result = null)` is public. Do not add a public `Toast.Intend` parameter.
- `ToastConfiguration` publicly exposes only `Duration` and `Placement`. The standard string-configurator intent remains internal and is mapped by `ToastContainer` to root `role` / `aria-live` through existing `AdditionalAttributes`. Do not invent a public `Toast.Intend`, `ToastConfiguration.Intend`, `SetPlacement`, `ToastIntent`, `OnDismiss`, `ActionContent`, `Progress`, `Size` or a new `@bind` contract.
- Existing defaults intentionally differ: direct `Toast`/`ToastConfiguration` 2500ms; string configurator 3500ms. Do not silently call these a unified seven-second default. Fluent 2's approx. seven-second passive recommendation is a documented deviation awaiting product decision.

## Non-negotiable behavior

- None/Info: root `role=status`, `aria-live=polite`; Success/Warning/Error: `role=alert`, `aria-live=assertive`; all use `aria-atomic=true`.
- No automatic focus, focus trap, modal role or Toast-owned overlay. Dismiss remains a keyboard-operable Bluent Link/button named by `DismissTitle`.
- Pointer hover or keyboard focus inside pauses the timeout. When both have left, the full configured timeout restarts (elapsed time is not preserved). `null` duration disables automatic dismissal.
- Fade and slide can both raise `animationend`; `OnClose` must complete exactly once.
- Six placements: TopStart/TopCenter/TopEnd/BottomStart/BottomCenter/BottomEnd. Start/end use logical positions and mirror in RTL.
- Limit to four toasts per placement. Fifth insertion removes oldest in that placement and completes its `ShowAsync` task with `null`. Different placements have independent limits.
- Container disposal completes remaining service tasks with `null`. No subscribed container completes a new service task immediately with `null`.
- Preserve neutral theme surfaces and tokens, 16px stack gap, responsive 380px max width, reduced-motion and forced-colors handling.
- Keep custom content and result flow; the custom component owns its interactive control names. Do not add a competing nested live region by default.

## Verification

Focused renderer/contract tests:

```bash
dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter FullyQualifiedName~ToastRenderSemanticsTests
```

Library build and style build:

```bash
npm run build:scss --prefix src/Bluent.UI
dotnet build src/Bluent.UI/Bluent.UI.csproj --configuration Release --no-restore -warnaserror
```

Verified on Chrome + Debug WebAssembly: desktop 1200×757 and mobile 390×844; all six placements in LTR/RTL; Light/Dark; intent/live-region mappings; dismiss; five-item eviction to four; mobile gutters/no overflow; keyboard focus pause beyond 30 seconds. Focused renderer tests 15/15, full Release tests on the rebased base 582/582, full Release solution build 0 warnings/errors, Bluent.UI Release build 0 warnings/errors, Sass 1.108.2 regeneration, docs/Skill contracts and 376-file Markdown links pass; the 52 native-zoom quality-contract tests pass. Production-published InteractiveServer was verified on Dev01 / Windows 11 Pro / Chrome: the circuit hydrated; an Error Toast rendered as `role=alert`; the named dismiss control removed it; an Info Toast rendered as `role=status`; and Queue five Toasts left exactly four in that placement (2–5). The temporary SSR probe route was removed after testing. Native Windows High Contrast Black was enabled through the OS, read back, visually captured with the Error Toast and named dismiss control, and the original High Contrast White/disabled state was restored exactly. The screenshot is `docs/v3/quality/evidence/issue-470/native-windows-high-contrast/toast-native-high-contrast-black.png`; `production-interactive-server-report.json` records the server checks. An Edge 158 CDP emulation probe explicitly queried `matchMedia('(forced-colors: active)')` against the production-served Toast stylesheet and verified system `Canvas`/`CanvasText` colors, visible border and removed shadow. Its JSON and screenshot are under `docs/v3/quality/evidence/issue-470/forced-colors-emulation/`. This source-matched static markup probe is browser emulation, separate from the native Windows High Contrast Black screenshot/read-back evidence; it does not prove a native OS theme a second time. Native Chromium site zoom was separately verified against the Release-published `/compatibility/server` route on exact commit `6a42436f88f60f1f062ded1ad161af299d2823c1`, Chrome 159.0.8154.58, Windows 11 Pro: persisted native per-host zoom 200% and 400%, **10/10 each**, zero overflow, real pointer label activation, Tab focus-visible and exactly-once Enter; each owned profile cleaned with zero remaining processes. Evidence: `docs/v3/quality/evidence/issue-470/native-site-zoom/chrome-interactive-server/`. Spoken NVDA/Narrator/VoiceOver testing remains unverified; do not claim WCAG or AT certification. The shared Dialog/Chrome probe was also fixed: 31/31 passed locally on Chrome/WebAssembly (MacBook3) and 31/31 on Production InteractiveServer (Dev01). Rebased head `753dbab6` was re-run with Chrome 159 / Production InteractiveServer: 31/31, zero runtime errors; report and seven screenshots use the `chrome-server-rebased` prefix under `docs/v3/quality/evidence/issue-459/`.

## Version routing and completion

- Keep `docs/components/toast.md` unchanged; it remains the existing 2.x consumer reference.
- Classify M60 accurately: public component/configuration/service API and compiled CLR contract remain unchanged; timer, announcement, cap/eviction and container task completion are observable v3 behavior changes, with intent semantics projected through existing `AdditionalAttributes`.
- Keep this task branch and any PR targeting `bluent-v3` only. Do not merge to `Dev`, `main`, stable, publish NuGet packages or deploy.
- Issue status remains In Progress until canonical docs, demo, tests, visual/browser evidence and PR are review-ready. Done requires accepted merge into `bluent-v3`.
