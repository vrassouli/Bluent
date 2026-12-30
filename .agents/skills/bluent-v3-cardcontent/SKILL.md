# Bluent v3 CardContent — Issue #513 task Skill

> **Completed and integrated:** Issue #513 was closed and Project #5 Status is `Done` after PR [#680](https://github.com/vrassouli/Bluent/pull/680) (final head `c4a3f1664e44defe0daecfcf5ec7453bd3722379`, merge `aedf7fc17c8d9fde6289fa533c9b3eb745392d83`) merged into `bluent-v3` on 2026-12-16. This remains unreleased v3 integration; existing 2.x Card documentation and packages remain authoritative for released consumers.

## Sources of truth

- Issue: https://github.com/vrassouli/Bluent/issues/513
- Canonical reference: ../../../docs/v3/components/card-content.md
- Design/API contract: ../../../docs/v3/design/CARDCONTENT-DESIGN-AND-API-CONTRACT.md
- API/asset inventory: ../../../docs/v3/design/CARDCONTENT-API-ASSET-INVENTORY.md
- Parent Card contract: ../../../docs/v3/components/card.md and .agents/skills/bluent-v3-card/SKILL.md
- Parent CardHeader: ../../../docs/v3/components/card-header.md
- Migration: M87 in ../../../docs/v3/design/MIGRATION-IMPACT-LEDGER.md
- Evidence: ../../../docs/v3/quality/evidence/issue-513/README.md
- Penpot: Bluent v3 Design System, file b64f6665-c9ab-80b5-8008-c4ac99d9d000, page 107 (9496bca2-43d8-8054-8009-1a8fb6fb95b2), four editable boards and two native parent-context Variant Containers are listed in the design contract.
- Source: src/Bluent.UI/Components/CardComponent/CardContent.razor(.cs)
- Parent style: src/Bluent.UI/Styles/Components/_card.scss
- Demo: /components/card-contents, CardContentShowcase.razor(.css), shared with /compatibility/card-content-server.
- Focused tests: tests/RegexSampleGeneratorTest/CardContentRenderTests.cs

## API and ownership rules

- Preserve exactly one direct [Parameter]: ChildContent: RenderFragment?, default null.
- Id, Class, Style, AdditionalAttributes and Tooltip parameters are inherited. Id is computed from unmatched id, not a declared CardContent parameter.
- The root remains one plain div.card-content. Empty content remains an empty wrapper. Do not add empty-state copy, heading, default content, role, tabindex, ARIA widget state, keyboard handler or callback.
- Do not add Size, Appearance, Orientation, Disabled, Selected, Href, OnClick, density, focus or theme API. These belong to Card or its caller.
- Do not add a private background, border, elevation, padding token, transition, CSS file, JS module, localization resource or package dependency. Existing Card CSS supplies min-inline-size: 0, zero margin and overflow-wrap: anywhere.
- Card owns Small/Medium/Large (8/12/16px; Medium default), Filled/FilledAlternative/Outline/Subtle (Filled default), Orientation, theme, state, focus and motion/contrast styles.
- CardContent forwards caller id, data-*, aria-*, dir and lang on the wrapper. It does not reinterpret caller content.
- Static/composite Card is role=group and may contain independently operable child controls. Never nest independent interactive descendants inside an active Card button, selectable checkbox or link. Parent Card owns role/tabindex/keyboard behavior; CardContent remains presentational.
- Tooltip properties are inherited, but CardContent does not add a tab stop. Do not claim a tooltip on the plain wrapper is keyboard discoverable on its own.
- RTL changes inline layout, never DOM/keyboard order. Headings, link names and descendant-control labels remain caller responsibilities.

## Verification

Run from the repository root:

~~~powershell
dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj -c Release --no-restore --filter FullyQualifiedName~CardContentRenderTests
dotnet build src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj -c Release --no-restore -warnaserror
dotnet build src/Bluent.UI.Demo.SSR/Bluent.UI.Demo.SSR.csproj -c Release --no-restore -warnaserror
npm run build:scss --prefix src/Bluent.UI
python scripts/quality/check_v3_docs_contract.py
python scripts/quality/check_v3_skill_contract.py
python scripts/quality/check_markdown_links.py
dotnet build Bluent.sln -c Release --no-restore -warnaserror
dotnet test Bluent.sln -c Release --no-build
~~~

Run Chrome/Edge WebAssembly and production-published InteractiveServer probes, check page width at 320px, Persian RTL, child focus/action, computed parent spacing and Card semantics. Keep browser emulation distinct from native OS contrast themes, physical touch-device and spoken AT testing.

## Workflow and review boundary

Use the actual GitHub Project #5 status sequence Backlog → Ready → In progress → Review → Done. Move to Review only when the bluent-v3 PR and retained evidence are ready; Done requires accepted merge into bluent-v3. Keep work isolated to v3/issue-513-cardcontent. Do not merge to Dev/main, change 2.x files, publish NuGet, tag or deploy. Do not claim human design sign-off or pixel-diff approval from an AI-authored Penpot engineering proposal.

## Review status

The product wrapper/API remains intentionally unchanged; the issue closes the missing independent component contract, demo, design, tests and migration documentation. The focused HtmlRenderer/reflection suite passed **11/11** on the current checkout. The live Chrome/Edge x WebAssembly/production InteractiveServer matrix passed **96/96**, with zero runtime errors and zero failed network responses; four JSON reports and 16 screenshots are retained under the issue evidence folders. Demo.Pages and Demo.SSR Release builds passed with warnings treated as errors. The historical full Release solution build passed with 0 warnings/errors and all **834/834** solution tests passed on the M87 task tree. Exact-head hosted PR #680 CI completed with **52 successes, 3 conditional skips and 0 failures**. Issue #513 is closed and Project #5 Status is `Done`. Native OS contrast-theme, physical touch-device and spoken AT testing are not claimed.
