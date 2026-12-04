# Bluent v3 Skeleton — #450 task handoff

> **Review · PR #588 is ready for acceptance review · unreleased.** Work is isolated to v3/issue-450-skeleton and the PR targets bluent-v3. Existing 2.x docs, consumer Skill, source and packages remain authoritative for released applications.

## Sources of truth

1. [Canonical v3 Skeleton reference](../../../docs/v3/components/skeleton.md) — source-backed public API, DOM semantics, usage and evidence limits.
2. [Approved design/API contract](../../../docs/v3/design/SKELETON-DESIGN-AND-API-CONTRACT.md) — Fluent crosswalk, decisions and Penpot boards.
3. [Issue #450](https://github.com/vrassouli/Bluent/issues/450) — maintainer acceptance, implementation and review lifecycle.
4. Owned Penpot file **Bluent v3 Design System**, file b64f6665-c9ab-80b5-8008-c4ac99d9d000, page 72 (5262518f-8df5-8023-8009-0a5dbc2eca16). Boards: anatomy/API 5262518f-8df5-8023-8009-0a5dbcc449b3; composition 52a95bae-f4e7-80c5-8009-0a65fc9d8415; theme/density/interaction eb3c7847-6053-80d8-8009-0a8ca836e4fe. All three are editable and marked DESIGN APPROVED for #450.
5. Component source: src/Bluent.UI/Components/SkeletonComponent/; stylesheet: src/Bluent.UI/Styles/Components/_skeleton.scss.
6. WebAssembly showcase: /components/skeletons — src/Bluent.UI.Demo.Pages/Pages/Components/Skeletons.razor. Production-published InteractiveServer fixture: /compatibility/skeletons-server — src/Bluent.UI.Demo.SSR/Components/Pages/SkeletonServerProbe.razor.
7. Renderer tests: tests/RegexSampleGeneratorTest/SkeletonRenderSemanticsTests.cs. Browser runner/probe: scripts/quality/run_v3_skeleton.ps1 and scripts/quality/probe_v3_skeleton.mjs. Evidence: docs/v3/quality/evidence/issue-450/.

## Public contract

- Shape: SkeletonShape.Rectangle (default) or SkeletonShape.Circle. Existing API/default preserved.
- Animation: SkeletonAnimation.Wave (default), Pulse or None. Additive v3 parameter; None is a Bluent static-mode extension.
- Inherited: Id, Class, Style, AdditionalAttributes and shared Tooltip support from BluentUiComponentBase.
- Width/Height/Size remain consumer CSS/layout responsibilities.
- No ChildContent, Pattern/SVG slot, Appearance, polymorphic As, IsLoaded, component-owned loading state, task lifecycle or callbacks.

## Accessibility and composition rules

- The root is an empty div with aria-hidden=true. It is decorative and never interactive.
- The component filters aria-hidden, aria-live, aria-busy, role and tabindex from AdditionalAttributes to prevent caller overrides that contradict the decorative contract.
- Host region owns aria-busy and any completion announcement; do not assign loading/status semantics to each Skeleton.
- Use multiple Rectangle/Circle instances within the same parent layout for profile, article, media and data-row compositions.
- Wave/Pulse are synchronized by shared CSS timing. None is static.
- prefers-reduced-motion disables Wave/Pulse. Browser forced-colors uses Canvas/CanvasText, a one-pixel outline and no animation.
- Parent layout owns logical RTL/LTR composition, sizing, focus and responsive reflow. Skeleton itself contains no directional text.

## Verification

Run from the repo root:

    dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter FullyQualifiedName~SkeletonRenderSemanticsTests
    Push-Location src/Bluent.UI; npm run build:scss; Pop-Location
    dotnet build src/Bluent.UI/Bluent.UI.csproj --configuration Release --no-restore -warnaserror
    dotnet build src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj --configuration Release --no-restore -warnaserror
    python scripts/quality/check_v3_docs_contract.py
    python scripts/quality/check_v3_skill_contract.py
    python scripts/quality/test_v3_compiled_contract.py -v
    python -m unittest scripts.quality.test_v3_issue418_additive_api_ledger -v
    dotnet scripts/quality/v3_compiled_inventory/bin/Release/net10.0/V3CompiledInventory.dll . --check-contracts --contracts-path docs/v3/inventory/public-component-contracts.json
    python scripts/quality/check_markdown_links.py
    pwsh -NoProfile -File scripts/quality/run_v3_skeleton.ps1 -Browser Chrome -Mode WebAssembly
    pwsh -NoProfile -File scripts/quality/run_v3_skeleton.ps1 -Browser Chrome -Mode Server
    pwsh -NoProfile -File scripts/quality/run_v3_skeleton.ps1 -Browser Edge -Mode WebAssembly
    pwsh -NoProfile -File scripts/quality/run_v3_skeleton.ps1 -Browser Edge -Mode Server

Local evidence checkpoint: focused HtmlRenderer tests 5/5; Demo.Pages Release build 0 warnings/0 errors; browser matrix 64/64 across Chrome/Edge × WebAssembly/production InteractiveServer, with four JSON reports and twenty-four PNGs. The browser probe includes reduced-motion and forced-colors emulation, 320px/RTL reflow and runtime/network failures. Cleanup remaining=0 for all four cells.

Browser-emulated forced-colors is not native Windows Contrast Themes certification. Native OS contrast and spoken Narrator/NVDA/VoiceOver output are not claimed. Full solution Release build/tests passed (0 warnings/errors, 414/414). Compiled public API census regression passes 15/15; the Issue #418 additive ledger regression passes 8/8 against the updated aggregate. The approved snapshot delta is limited to Skeleton.Animation. Exact-head hosted GitHub Actions for implementation commit bce503febc0e32565ec615f824b6d312ac6e9b1e completed 13/13 workflows successfully. Any subsequent documentation-only commit must pass its own exact-head checks before acceptance.

Keep all changes on v3/issue-450-skeleton. Do not merge to Dev/main/stable, modify 2.x, publish NuGet or deploy. Do not mark Done until the PR is accepted and merged into bluent-v3.
