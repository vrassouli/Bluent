# Bluent v3 MessageBar — Issue #471 task Skill

> **Implementation proposal on task branch; not merged or released.** Use only for the isolated v3 MessageBar task branch v3/issue-471-messagebar targeting bluent-v3. The current 2.x MessageBar reference and consumer Skill remain authoritative for released packages.

## Sources of truth

- Issue: https://github.com/vrassouli/Bluent/issues/471
- Canonical v3 reference: ../../../docs/v3/components/message-bar.md
- Design/API contract: ../../../docs/v3/design/MESSAGEBAR-DESIGN-AND-API-CONTRACT.md
- Source/API/asset inventory: ../../../docs/v3/design/MESSAGEBAR-API-ASSET-INVENTORY.md
- Migration: ../../../docs/v3/design/MIGRATION-IMPACT-LEDGER.md, M58
- Figma working file: https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc?node-id=348-426
- Component Set: node 348:426; boards 348:192 (anatomy/API), 348:290 (variants/responsive), 348:358 (accessibility/behavior); all on existing page 0:1 because the Starter plan limits pages to three.
- Source: src/Bluent.UI/Components/MessageBarComponent/
- Styles: src/Bluent.UI/Styles/Components/_message-bar.scss
- Demo: /components/message-bars, src/Bluent.UI.Demo.Pages/Pages/Components/MessageBars.razor
- Tests: tests/RegexSampleGeneratorTest/MessageBarRenderSemanticsTests.cs
- Evidence: docs/v3/quality/evidence/issue-471/README.md

## Branch, status and release boundaries

- Keep all work on v3/issue-471-messagebar, based on current bluent-v3.
- PR base must be bluent-v3. Never merge, cherry-pick or publish this work to Dev, main, stable branches or 2.x NuGet.
- Project #5 Status follows Backlog → Ready → In progress → Review → Done. Issue #471 is currently In progress; mark Review only after reviewable PR and evidence are ready. Done requires accepted merge into bluent-v3.
- Foundations #417/#418/#419/#420/#425 are closed. The Component Lab platform prerequisite from #421 was accepted and integrated via #551/#557; the wider 66-family coverage ledger remains open but is not a component-specific blocker for #471.
- Do not claim independent human design approval or pixel-diff/AT certification based on the Figma proposal.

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

Observed task checkpoint: focused tests **10/10**; full solution tests **554/554**; full Release solution build **0 warnings / 0 errors** after dotnet restore Bluent.sln; Bluent.UI and Demo.Pages Release builds **0 warnings / 0 errors**; SCSS build passed with upstream Sass/Bootstrap deprecation warnings. Refreshed restore assets use Microsoft.AspNetCore.Components.WebAssembly.Server **10.0.16** from the existing SSR project reference. Local Release package Bluent.UI.1.0.0.nupkg packed successfully and was inspected: 54 entries, assembly and README present, static web assets and fa-IR/Bluent.UI.resources.dll included, and bui-message-bar found in the packaged component CSS. No package was published.

Browser, native Windows Contrast Themes, spoken Narrator/NVDA/VoiceOver and design-parity review remain separate evidence gates. HtmlRenderer does not certify browser focus or spoken assistive technology.

## Maintenance rule

Update this Skill when the source-backed API or lifecycle changes. Keep the existing 2.x consumer reference unchanged until a separate v3 release/migration approval.
