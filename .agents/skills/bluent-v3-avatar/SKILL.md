# Bluent v3 Avatar — Issue #446 handoff

> Unreleased task-branch implementation. Use only with v3/issue-446-avatar targeting bluent-v3. Existing 2.x package/API and documentation remain authoritative for released consumers.

## Source of truth

- Issue: https://github.com/vrassouli/Bluent/issues/446
- Canonical record: ../../../docs/v3/components/avatar.md
- Design/API contract: ../../../docs/v3/design/AVATAR-DESIGN-AND-API-CONTRACT.md
- Migration ledger: ../../../docs/v3/design/MIGRATION-IMPACT-LEDGER.md, M33
- Evidence: ../../../docs/v3/quality/evidence/issue-446/README.md
- Demo: src/Bluent.UI.Demo.Pages/Pages/Components/Avatars.razor, route /components/avatars
- Source: src/Bluent.UI/Components/AvatarComponent/
- Style: src/Bluent.UI/Styles/Components/_avatar.scss
- Renderer tests: tests/RegexSampleGeneratorTest/AvatarRenderSemanticsTests.cs
- Browser runner/probe: scripts/quality/run_v3_avatar.ps1 and scripts/quality/probe_v3_avatar.mjs

## Design provenance

Owned Penpot file **Bluent v3 Design System**: b64f6665-c9ab-80b5-8008-c4ac99d9d000.

Page 68: a83e5da0-ea5e-8019-8009-07add3ecfeae
- Anatomy/API board: a83e5da0-ea5e-8019-8009-07ae059b8903
- Size/shape/fallback board: a83e5da0-ea5e-8019-8009-07ae4894cab3
- Accessibility/theme/RTL board: a83e5da0-ea5e-8019-8009-07ae50084a3f

The three editable boards were accepted for this task under delegated engineering/product review. Do not imply independent human sign-off or pixel-diff certification.

## Contract decisions

- One identity representation at a time: image → explicit/name-derived initials → typed icon → neutral empty marker.
- Image failure is owned by Blazor component state; a new ImageSource resets the failure state.
- Accessible root-name precedence: aria-labelledby → aria-label → Name → displayed Initials. Inner image/icon are decorative.
- Interactive Avatar (OnClick or Popover) is a native button type=button and requires an accessible name. Static Avatar is non-focusable by default; an inherited Tooltip provides tabindex=0 and caller tabindex takes precedence.
- Add InitialsSeparator and retain obsolete InitialsSeperator as a compatibility alias. Correctly spelled parameter wins.
- Preserve all 14 AvatarSize values, Circle/Square, defaults Size32/Circle, Color/AutoColor precedence and existing Popover ownership.
- No Presence, Activity, badge-slot, ChildContent, live-region or new token API. #418 remains token owner.

## Verification

Focused renderer suite:

    dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter FullyQualifiedName~AvatarRenderSemanticsTests

Dedicated browser matrix:

    pwsh -NoProfile -File scripts/quality/run_v3_avatar.ps1 -Browser Chrome -Mode WebAssembly
    pwsh -NoProfile -File scripts/quality/run_v3_avatar.ps1 -Browser Chrome -Mode Server
    pwsh -NoProfile -File scripts/quality/run_v3_avatar.ps1 -Browser Edge -Mode WebAssembly
    pwsh -NoProfile -File scripts/quality/run_v3_avatar.ps1 -Browser Edge -Mode Server

2026-12-01 checkpoint: focused HtmlRenderer tests 15/15; Chrome/Edge × WebAssembly/production-published InteractiveServer 80/80 (20 per cell); eight desktop/320px screenshots and four JSON reports retained in docs/v3/quality/evidence/issue-446/. Native OS contrast and spoken Narrator/NVDA/VoiceOver output were not run. Browser-emulated Forced Colors and Chromium AX-tree checks are not native OS/AT certification.

Keep the task isolated. PR base must be bluent-v3; do not merge to Dev/main, publish a stable NuGet package or deploy. Project #5 reaches Review only when PR and evidence are ready, and Done only after acceptance/merge.
