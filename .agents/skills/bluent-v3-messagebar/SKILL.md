# Bluent v3 MessageBar — Issue #471 task Skill

> **Completed and squash-merged into `bluent-v3` via PR #622 on 2026-12-11 (merge commit `4b28922728c138b7129d84ab16e55c70c7e8819a`).** Issue #471 is closed and Project #5 Status is Done. This is unreleased v3 work; the existing 2.x consumer reference and Skill remain authoritative for released packages.

## Sources of truth

- Issue: https://github.com/vrassouli/Bluent/issues/471
- Canonical v3 reference: ../../../docs/v3/components/message-bar.md
- Design/API contract: ../../../docs/v3/design/MESSAGEBAR-DESIGN-AND-API-CONTRACT.md
- Source/API/asset inventory: ../../../docs/v3/design/MESSAGEBAR-API-ASSET-INVENTORY.md
- Migration: ../../../docs/v3/design/MIGRATION-IMPACT-LEDGER.md, M59
- Figma working file: https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc?node-id=348-426
- Component Set: node 348:426; boards 348:192 (anatomy/API), 348:290 (variants/responsive), 348:358 (accessibility/behavior); all on existing page 0:1 because the Starter plan limits pages to three.
- Source: src/Bluent.UI/Components/MessageBarComponent/
- Styles: src/Bluent.UI/Styles/Components/_message-bar.scss
- Demo: /components/message-bars, src/Bluent.UI.Demo.Pages/Pages/Components/MessageBars.razor
- Tests: tests/RegexSampleGeneratorTest/MessageBarRenderSemanticsTests.cs
- Evidence: docs/v3/quality/evidence/issue-471/README.md

## Branch, status and release boundaries

- Completed task branch: `v3/issue-471-messagebar`; merged task code now lives on `bluent-v3`.
- PR #622 targeted and was merged into `bluent-v3`. Never merge, cherry-pick or publish this work to Dev, main, stable branches or 2.x NuGet.
- Project #5 Status for #471 is Done; Issue #471 is closed after the accepted merge into `bluent-v3`.
- Foundations #417/#418/#419/#420/#425 are closed. The Component Lab platform prerequisite from #421 was accepted and integrated via #551/#557; the wider 66-family coverage ledger remains open but is not a component-specific blocker for #471.
- Delegated Figma parity review was accepted under explicit maintainer direction. This is not an independent third-party design signature or pixel-diff certification. Native Windows High Contrast Black is verified; High Contrast White and spoken NVDA/Narrator/VoiceOver output are not claimed.

## Public API contract

Retain MessageBarType values Default, Warning, Danger, Success, Information and direct parameters Type, Dismissed, DismissedChanged, Dismissable, ChildContent, Actions, Multiline, OnDismiss and Icon. The additive nullable DismissButtonLabel parameter is an optional accessible-name override. When omitted or blank, Bluent supplies English “Dismiss message” and Persian “بستن پیام”.

Inherited members include Id, Class, Style, AdditionalAttributes, Tooltip, TooltipContent, TooltipPlacement, TooltipAppearance and DisplayTooltipArrow. There is no MessageBar-owned JS module, service, overlay, portal, timer, static image or custom disposal contract.

## Required behavior

- Dismissed is synchronized from external transitions in both directions. A changed incoming value is authoritative; rerendering with the same unchanged input must not undo a local dismissal.
- Without OnDismiss, local dismissal hides the component and invokes DismissedChanged(true).
- When OnDismiss is supplied, preserve its existing override semantics: do not automatically hide or also invoke DismissedChanged; the parent owns the visibility transition.
- Warning and Danger messages use role=alert; Default, Information and Success use role=status. Do not add a redundant aria-live.
- The message body alone owns role and aria-atomic=true. The intent icon is aria-hidden. Actions and Dismiss remain siblings outside the live region.
- The icon-only dismiss Button receives a localized accessible name from Bluent by default; DismissButtonLabel optionally overrides it. Keep native button keyboard behavior; do not invent roving focus, arrow-key navigation, a focus trap or portal.
- Keep the existing intent token families. CSS uses logical properties, wraps at narrow viewports and preserves visible forced-colors boundaries.
- Keep Actions as a RenderFragment; use normal Bluent Button/Link components. Do not embed interactive controls inside the live-region message text.

## Verification

Focused renderer tests:

~~~powershell
dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter FullyQualifiedName~MessageBarRenderSemanticsTests
~~~

Component and demo builds:

~~~powershell
npm run build:scss --prefix src/Bluent.UI
dotnet build src/Bluent.UI/Bluent.UI.csproj --configuration Release --no-restore -warnaserror
dotnet build src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj --configuration Release --no-restore -warnaserror
~~~

Full solution tests:

~~~powershell
dotnet test Bluent.sln --configuration Release --no-build --no-restore
python scripts/quality/test_v3_compiled_contract.py -v
~~~

Observed task checkpoint: focused tests **10/10**; full solution tests **567/567**; full Release solution build **0 warnings / 0 errors** after dotnet restore Bluent.sln; Bluent.UI and Demo.Pages Release builds **0 warnings / 0 errors**; SCSS build passed with upstream Sass/Bootstrap deprecation warnings. Refreshed restore assets use Microsoft.AspNetCore.Components.WebAssembly.Server **10.0.16** from the existing SSR project reference. Local Release package Bluent.UI.1.0.0.nupkg packed successfully and was inspected: 54 entries, assembly and README present, static web assets and fa-IR/Bluent.UI.resources.dll included, and bui-message-bar found in the packaged component CSS. No package was published.

Chrome/Edge runtime evidence, native Windows High Contrast Black and delegated Figma/source parity review are recorded in the evidence log. High Contrast White and spoken Narrator/NVDA/VoiceOver output are not claimed. HtmlRenderer does not certify browser focus or spoken assistive technology.

## Maintenance rule

Update this Skill when the source-backed API or lifecycle changes. Keep the existing 2.x consumer reference unchanged until a separate v3 release/migration approval.
