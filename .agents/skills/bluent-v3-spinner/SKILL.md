# Bluent v3 Spinner — #448 task handoff

Use this Skill only for the isolated v3 Spinner task. The task branch is v3/issue-448-spinner and the integration target is bluent-v3. This is unreleased work; existing 2.x source, NuGet packages and consumer reference remain authoritative for released applications.

## Sources of truth

1. [Canonical v3 Spinner record](../../../docs/v3/components/spinner.md).
2. [Design and API contract](../../../docs/v3/design/SPINNER-DESIGN-AND-API-CONTRACT.md).
3. [Issue #448](https://github.com/vrassouli/Bluent/issues/448).
4. Owned Penpot file Bluent v3 Design System: file b64f6665-c9ab-80b5-8008-c4ac99d9d000, page 70 f430d751-d0e0-8079-8009-08f1562f887e. Editable boards: anatomy/API f430d751-d0e0-8079-8009-08f156601ddf; sizes/layout f430d751-d0e0-8079-8009-08f1589a805d; accessibility/motion f430d751-d0e0-8079-8009-08f15cc1c001.
5. Component source: src/Bluent.UI/Components/SpinnerComponent/ and src/Bluent.UI/Styles/Components/_spinner.scss.
6. WebAssembly showcase: /components/spinners, src/Bluent.UI.Demo.Pages/Pages/Components/Spinners.razor. Production-published InteractiveServer fixture: /compatibility/spinners-server, src/Bluent.UI.Demo.SSR/Components/Pages/SpinnerServerProbe.razor.
7. Renderer tests: tests/RegexSampleGeneratorTest/SpinnerRenderSemanticsTests.cs. Browser runner/probe: scripts/quality/run_v3_spinner.ps1 and scripts/quality/probe_v3_spinner.mjs. Evidence: docs/v3/quality/evidence/issue-448/.

## Public contract

Preserve the existing direct parameters and defaults:
- Appearance: SpinnerAppearance.Primary / Inverted.
- LabelPosition: SpinnerLabelPosition.Before / After / Above / Below; default Below.
- Size: ExtraTiny / Tiny / ExtraSmall / Small / Medium / Large / ExtraLarge / Huge; default Medium.
- Label: string?; null by default.

Retain all eight ring diameters (16, 20, 24, 28, 32, 36, 40, 44 CSS px) and inherited BluentUiComponentBase behavior. Do not add Delay, Progress/Value, Busy, Overlay, Fullscreen, Disabled, ChildContent, cancellation, completion callbacks or operation ownership.

Spinner is a CSS-driven indeterminate presentation component. Use ProgressBar for measurable progress.

## Accessibility and styling contract

- Non-empty Label: root role=status; aria-labelledby references the visible label span; ring and moving artwork aria-hidden=true. Do not duplicate aria-live.
- Empty or whitespace Label: decorative ring only; no empty live region or aria-busy. The host owns any needed announcement and aria-busy on the affected content region.
- Spinner is not interactive and creates no tab stop or focus state.
- Label text uses dir=auto. Keep logical flex layout and all four placements for RTL.
- prefers-reduced-motion uses a static partial-ring indicator.
- forced-colors uses Canvas, CanvasText and Highlight system colors.
- Inverted appearance requires a host surface with suitable contrast.

## Verification

Run:
    dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --filter FullyQualifiedName~SpinnerRenderSemanticsTests
    Push-Location src/Bluent.UI; npm run build:scss; Pop-Location
    dotnet build src/Bluent.UI/Bluent.UI.csproj --configuration Release --no-restore -warnaserror
    dotnet build src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj --configuration Release --no-restore -warnaserror
    python scripts/quality/check_v3_docs_contract.py
    python scripts/quality/check_v3_skill_contract.py
    python scripts/quality/check_markdown_links.py
    pwsh -NoProfile -File scripts/quality/run_v3_spinner.ps1 -Browser Chrome -Mode WebAssembly
    pwsh -NoProfile -File scripts/quality/run_v3_spinner.ps1 -Browser Chrome -Mode Server
    pwsh -NoProfile -File scripts/quality/run_v3_spinner.ps1 -Browser Edge -Mode WebAssembly
    pwsh -NoProfile -File scripts/quality/run_v3_spinner.ps1 -Browser Edge -Mode Server

Local checkpoint on 2026-12-02: Release solution build 0 warnings / 0 errors; full tests 409/409; focused Spinner HtmlRenderer 6/6; docs/Skill contract guards clean and their regression suites 28/28; Chrome/Edge × WebAssembly/production-published InteractiveServer browser matrix 48/48 (12 per cell), four JSON reports and twenty PNG captures. The browser probe checks accessible status name via Chromium AX, decorative unlabeled state, all sizes/positions/appearances, reduced-motion, browser-emulated forced-colors, RTL, 320px overflow and runtime/console/network failures. Browser emulation is not native Windows Contrast Themes acceptance. Spoken Narrator/NVDA/VoiceOver output and independent human design/pixel-diff sign-off are not claimed. Exact-head hosted CI requires the pushed PR head.

Keep all changes on v3/issue-448-spinner. Do not merge to Dev/main/stable, alter 2.x documentation, publish NuGet or deploy. Do not move the issue to Review until required evidence and the bluent-v3 PR are ready, and do not mark Done until accepted merge into bluent-v3.
