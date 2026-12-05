# Bluent v3 ProgressBar — #449 task handoff

> **AI design review accepted · implementation and validation complete · awaiting acceptance/merge into bluent-v3.** Use only with Issue #449 and branch v3/issue-449-progressbar targeting bluent-v3. PR #587 is open, non-draft, mergeable and clean against the latest base. Exact-head hosted CI on 3262b4c0502d37a0c39667f0c4031f6b1618183f passed all 13 workflows and 56/56 check runs (54/54 workflow jobs). Project #5 Status is Review. This is unreleased v3 work; the 2.x ProgressBar reference remains authoritative for released packages.

## Sources of truth

- Canonical record: ../../../docs/v3/components/progress-bar.md
- Design/API contract: ../../../docs/v3/design/PROGRESSBAR-DESIGN-AND-API-CONTRACT.md
- Issue: https://github.com/vrassouli/Bluent/issues/449
- Owned Penpot file Bluent v3 Design System: b64f6665-c9ab-80b5-8008-c4ac99d9d000; Page 71 f430d751-d0e0-8079-8009-091000fc3afc; boards f430d751-d0e0-8079-8008-09104ffc87f8, f430d751-d0e0-8079-8009-091147ff7a4c, f430d751-d0e0-8079-8009-091148008fc2. All three are AI REVIEWED · DESIGN ACCEPTED; their PNG exports were visually reviewed on 2026-12-03. This delegated AI decision is not a human sign-off or automated pixel-diff/native OS/AT certification.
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

Current local result: focused tests 17/17; full Release solution build 0 warnings/errors; full solution tests 443/443; Chrome/Edge × WebAssembly/production-published InteractiveServer 48/48 (12 per cell), with JSON/PNG evidence in docs/v3/quality/evidence/issue-449/; Sass compilation/bundling completed with repository/dependency deprecation notices. The current exact head 3262b4c0502d37a0c39667f0c4031f6b1618183f includes the shared-asset CI fix and the latest bluent-v3 synchronization. Hosted CI completed 13/13 workflows and 56/56 check runs (54/54 workflow jobs), all successful with no failures or pending checks. Local full-solution verification is 443/443 tests and 0 warnings/errors; the post-sync browser matrix is 48/48. Browser-emulated forced-colors is not native OS contrast; no spoken AT acceptance is claimed. Browser-emulated forced-colors is not native OS contrast; no spoken AT acceptance is claimed.

## Workflow boundary

Stay on v3/issue-449-progressbar; PR base bluent-v3. Do not merge to Dev/main/stable, alter 2.x docs/packages, publish NuGet or deploy. Project #5 Status is Review after the design and evidence gate. Do not mark #449 Done before PR #587 is accepted and merged into bluent-v3. Do not broaden the one-issue exception under #552.
