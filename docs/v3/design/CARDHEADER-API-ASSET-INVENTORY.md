# CardHeader public API and asset inventory — #512

> Unreleased v3 inventory. Do not treat this page as a released consumer contract.

## Compiled public component surface

| Member | CLR type | Source | Kind |
| --- | --- | --- | --- |
| Image | Microsoft.AspNetCore.Components.RenderFragment | CardHeader.razor.cs | Parameter |
| Header | Microsoft.AspNetCore.Components.RenderFragment | CardHeader.razor.cs | Parameter |
| Description | Microsoft.AspNetCore.Components.RenderFragment | CardHeader.razor.cs | Parameter |
| Action | Microsoft.AspNetCore.Components.RenderFragment | CardHeader.razor.cs | Parameter |
| ContextualAction | System.Boolean | CardHeader.razor.cs | Parameter |

Direct parameters: exactly five. No direct methods/events/fields/constructor overloads or public dependencies were added by Issue #512. `GetClasses()` is the existing internal component styling hook.

## Inherited surface

Base type: `Bluent.UI.Components.BluentUiComponentBase`, through `Bluent.Core.BluentComponentBase`.

Common root attributes: computed Id, Class, Style and capture-unmatched AdditionalAttributes. Tooltip, TooltipContent, TooltipPlacement (Top default), TooltipAppearance (Default default) and DisplayTooltipArrow are inherited from the UI base; tooltip registration/disposal remains owned by that base.

## Source and static assets

| Concern | Ownership / file | Change in #512 |
| --- | --- | --- |
| Razor rendering | src/Bluent.UI/Components/CardComponent/CardHeader.razor | None |
| Parameter declarations | src/Bluent.UI/Components/CardComponent/CardHeader.razor.cs | None |
| Shared layout/theme rules | src/Bluent.UI/Styles/Components/_card.scss | None |
| JavaScript | None; parent card behavior and native child controls own interaction | None |
| Localization resources | None; supplied fragments are consumer content | None |
| Images/icons | Consumer-owned Image fragment | None |
| Demo route | src/Bluent.UI.Demo.Pages/Pages/Components/CardHeaders.razor (InteractiveAuto) | Added |
| Demo content | src/Bluent.UI.Demo.Pages/Pages/Components/CardHeaderShowcase.razor and scoped CSS | Added; reused by the production InteractiveServer probe |
| Tests | tests/RegexSampleGeneratorTest/CardHeaderRenderTests.cs | Added 6 renderer/reflection tests |

## Design and docs artifacts

- Penpot file: `b64f6665-c9ab-80b5-8008-c4ac99d9d000`
- Page: `98b14eb3-7de9-80c9-8009-1a153519a1c1`
- Boards: `98b14eb3-7de9-80c9-8009-1a1587defcde`, `98b14eb3-7de9-80c9-8009-1a158a8b0781`, `98b14eb3-7de9-80c9-8009-1a158d90f61e`
- Canonical reference: ../components/card-header.md
- Design contract: CARDHEADER-DESIGN-AND-API-CONTRACT.md
- Task skill: ../../../.agents/skills/bluent-v3-cardheader/SKILL.md
