# Bluent v3 ProgressBar — #449 task handoff

> Unreleased task work; In progress. Use only with Issue #449 and branch v3/issue-449-progressbar targeting bluent-v3. The 2.x ProgressBar reference remains authoritative for released packages.

## Sources of truth

- Canonical record: ../../../docs/v3/components/progress-bar.md
- Design/API contract: ../../../docs/v3/design/PROGRESSBAR-DESIGN-AND-API-CONTRACT.md
- Issue: https://github.com/vrassouli/Bluent/issues/449
- Owned Penpot file Bluent v3 Design System: b64f6665-c9ab-80b5-8008-c4ac99d9d000; Page 71 f430d751-d0e0-8079-8009-091000fc3afc; boards f430d751-d0e0-8079-8008-09104ffc87f8, f430d751-d0e0-8079-8009-091147ff7a4c, f430d751-d0e0-8079-8009-091148008fc2. Boards are proposals, not independent approval.
- Source: src/Bluent.UI/Components/ProgressBarComponent/
- Styles: src/Bluent.UI/Styles/Components/_progress-bar.scss
- Demo: /components/progress-bars
- Tests: tests/RegexSampleGeneratorTest/ProgressBarTests.cs

## Public contract

Direct parameters: Value (float, 0), Message (string?, null), Icon (IconDefinition?, null), Color (Brand), Size (Small), Indeterminate (false). Colors: Brand, Success, Warning, Error. Sizes: Small (2 px), Large (4 px). Retain inherited Id, Class, Style, AdditionalAttributes and Tooltip. No new binding/callback/task API. Do not invent Delay, Busy, Overlay, Fullscreen, Disabled, ChildContent, cancellation or completion members.

## Required behavior

- Root role=progressbar, aria-valuemin=0, aria-valuemax=100.
- Non-empty Message names the bar via aria-labelledby. Without Message, consumer must supply aria-label or aria-labelledby.
- Determinate: clamp 0–100; CSS width and aria-valuenow use the same invariant-culture value. NaN → 0; infinities clamp to 100/0.
- Indeterminate: omit aria-valuenow and inline percentage width entirely.
- Whitespace Message is absent. Icon is decorative and aria-hidden.
- Non-interactive: no focus, tab stop, click or keyboard behavior.
- Host owns task lifecycle, outcome text, live announcements and aria-busy.
- RTL fill begins at inline-start; indeterminate travel reverses. Reduced motion gets one short movement; forced colors use Canvas, CanvasText and Highlight.

## Verification

    dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --filter FullyQualifiedName~ProgressBarTests
    dotnet build src/Bluent.UI/Bluent.UI.csproj --configuration Release --no-restore -warnaserror
    dotnet build src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj --configuration Release --no-restore -warnaserror
    Push-Location src/Bluent.UI; npm run build:scss; Pop-Location
    python scripts/quality/check_v3_docs_contract.py
    python scripts/quality/check_v3_skill_contract.py
    python scripts/quality/check_markdown_links.py

Current local result: focused tests 17/17; full Release solution build 0 warnings/errors; full solution tests 425/425; Chrome/Edge × WebAssembly/production-published InteractiveServer 48/48 (12 per cell), with JSON/PNG evidence in docs/v3/quality/evidence/issue-449/; Sass compilation/bundling completed with repository/dependency deprecation notices. Browser-emulated forced-colors is not native OS contrast, and no spoken AT acceptance is claimed. Exact-head hosted CI remains pending the PR.

## Workflow boundary

Stay on v3/issue-449-progressbar; PR base bluent-v3. Do not merge to Dev/main/stable, alter 2.x docs/packages, publish NuGet or deploy. Do not move #449 to Review or Done before required evidence and accepted merge. Do not broaden the one-issue exception under #552.
