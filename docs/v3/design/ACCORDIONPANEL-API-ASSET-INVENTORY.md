# AccordionPanel public API and asset inventory (#507)

> Source-owned inventory for the independent AccordionPanel extension on `v3/issue-507-accordion-panel`. It builds on, and does not replace, the parent [Accordion #469 inventory](ACCORDION-API-ASSET-INVENTORY.md).

## Component and source ownership

| Asset | Path | Responsibility |
|---|---|---|
| Panel Razor | `src/Bluent.UI/Components/AccordionComponent/AccordionPanel.razor` | Heading, native disclosure trigger, sibling action, stable controlled panel shell |
| Panel code-behind | `src/Bluent.UI/Components/AccordionComponent/AccordionPanel.razor.cs` | Public parameters, expansion state/methods and focus restoration after collapse |
| Parent Accordion | `src/Bluent.UI/Components/AccordionComponent/Accordion.razor(.cs)` | Existing child registration and single/multiple expansion policy; unchanged by #507 |
| Styles | `src/Bluent.UI/Styles/Components/_accordion.scss` | Disabled disclosure state, themes, RTL, focus, forced-colors and reduced motion |
| Sass entry/generated CSS | `src/Bluent.UI/Styles/Components/components.scss`, `components.css`, `src/Bluent.UI/wwwroot/bluent.ui.components.min.css` | Existing component bundle and generated assets |
| Demo | `src/Bluent.UI.Demo.Pages/Pages/Components/Accordions.razor` | Disabled, independent action and focus-safe deferred content examples |
| Focused tests | `tests/RegexSampleGeneratorTest/AccordionRenderSemanticsTests.cs` | HtmlRenderer markup/API and state contract |
| Canonical consumer reference | `docs/v3/components/accordion.md` | Family API and usage guide |
| #507 contract | `docs/v3/design/ACCORDIONPANEL-DESIGN-AND-API-CONTRACT.md` | Child issue-specific decisions |
| #507 migration review | `docs/v3/design/ACCORDIONPANEL-API-MIGRATION-REVIEW.md` | Compiled metadata delta and compatibility |
| Penpot design | [Page 102](https://design.penpot.app/#/view/b64f6665-c9ab-80b5-8008-c4ac99d9d000?page-id=98b14eb3-7de9-80c9-8009-19c6e072fb57) | Editable #507 design boards |

## Direct public parameters

The complete direct `AccordionPanel` parameter set, including the #469 base and #507 delta:

| Parameter | CLR type | Default / requirement |
|---|---|---|
| `ChildContent` | `RenderFragment?` | null |
| `HeaderAction` | `RenderFragment?` | null |
| `Header` | `string` | `[EditorRequired]` |
| `HeaderIcon` | `IconDefinition?` | null |
| `PanelClasses` | `string?` | null |
| `DeferredLoading` | `bool` | false |
| `Disabled` | `bool` | false; #507 additive parameter |
| `Expanded` | `bool` | false |
| `ExpandedClasses` | `string?` | null |
| `CollapsedClasses` | `string?` | null |
| `ExpandedHeaderClasses` | `string?` | null |
| `CollapsedHeaderClasses` | `string?` | null |
| `HeadingLevel` | `int` | 3; normalized to 1–6 by #469 |
| `ExpandedChanged` | `EventCallback<bool>` | default callback |

Public methods remain `Expand()`, `Collapse()` and `Toggle()`. The only new direct public parameter in #507 is `Disabled`. `Accordion` retains the #469 parameters `ChildContent`, `HeaderAction` (default `Expand`) and `Multiple` (default false).

## Inherited public surface

`AccordionPanel` derives from `BluentUiComponentBase` (`src/Bluent.UI/Components/BluentUiComponentBase.cs`) and `BluentComponentBase` (`src/Bluent.Core/BluentComponentBase.cs`). The inherited contract includes:

- `AdditionalAttributes : Dictionary<string, object>?`, capturing unmatched attributes;
- `Class : string?`, `Style : string?`, computed `Id : string`;
- `GetClasses() : IEnumerable<string>` and `SetStateHasChanged()`;
- `Tooltip : string?`, `TooltipContent : RenderFragment?`, `TooltipPlacement : Placement` (default Top), `TooltipAppearance : PopoverAppearance` (default Default), `DisplayTooltipArrow : bool` (default false);
- `DisposeAsync() : ValueTask`, with inherited tooltip registration cleanup.

## Runtime assets and boundaries

- No JavaScript module, new image, font, icon asset, service or package dependency is added by the focus handoff or Disabled state.
- Focus observation uses the panel's native focus-in/out event boundary; a collapse restores focus after render only when focus was inside the panel subtree.
- The disclosure button's native `disabled` state is the accessibility/interaction mechanism. The action slot remains separate and independently interactive.
- CSS uses existing semantic tokens only; no Penpot-local draft variable is published.
- The existing icon catalog and `FluentIcons.ChevronRight` are reused.
- Existing v2.x consumer docs, source, assets, packages and deployments are unchanged.
