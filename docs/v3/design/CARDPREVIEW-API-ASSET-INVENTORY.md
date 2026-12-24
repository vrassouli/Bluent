# CardPreview — source/API/asset inventory (#515)

> Post-merge source/API inventory. Issue #515 was integrated into the Bluent v3 branch via PR #690 on 2026-12-17; this remains unreleased v3 integration.

## Direct public surface

| Member | Declared here | Type | Default |
|---|---:|---|---|
| ChildContent | Yes | RenderFragment? | null |
| Logo | Yes | RenderFragment? | null |

Inherited visual-base members: Id, Class, Style, AdditionalAttributes, Tooltip, TooltipContent, TooltipPlacement, TooltipAppearance, DisplayTooltipArrow.

## Source and runtime inventory

| Item | Source | Ownership / finding |
|---|---|---|
| Component markup | src/Bluent.UI/Components/CardComponent/CardPreview.razor | Plain wrapper, ChildContent then optional Logo |
| Parameter declarations | src/Bluent.UI/Components/CardComponent/CardPreview.razor.cs | Exactly two nullable RenderFragment parameters |
| Shared component base | src/Bluent.UI/Components/BluentUiComponentBase.cs and Bluent.Core base | Inherited attributes and Tooltip lifecycle |
| Preview style | src/Bluent.UI/Styles/Components/_card.scss | Child of .bui-card; parent owns size/orientation and surface |
| Card root | src/Bluent.UI/Components/CardComponent/Card.cs | Owns interaction semantics and visual chrome |
| Existing family usage | src/Bluent.UI.Demo.Pages/Pages/Components/Cards.razor | Existing composite and orientation examples |
| Focused renderer coverage | tests/RegexSampleGeneratorTest/CardPreviewRenderTests.cs | Slots, inherited attributes, parent semantics and variant ownership |
| Dedicated demo | CardPreviewShowcase.razor(.css) | Runnable media and Logo cases |
| Server probe | CardPreviewInteractiveServerProbe.razor | Production InteractiveServer route |

## Assets and dependencies

No new font, image, icon, JavaScript module, npm dependency, localization resource, theme token, NuGet package or generated binary is introduced. Showcase media is inline SVG/HTML. The Logo fragment remains consumer-owned.

## Historical #411 mapping

The #411 finding is parent-scoped: clickable/selectable non-link Card paths need semantic and keyboard review. It does not name CardPreview as a standalone accessibility defect. The parent Card owns this concern; Preview must not duplicate the role, focus or keyboard model.
