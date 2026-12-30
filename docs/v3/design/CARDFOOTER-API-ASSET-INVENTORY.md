# CardFooter — public API and asset inventory (#514)

## Source inventory

| Item | Existing declaration | Location | Issue action |
| --- | --- | --- | --- |
| CardFooter | public partial class CardFooter; inherits BluentUiComponentBase via Razor | src/Bluent.UI/Components/CardComponent/CardFooter.razor(.cs) | Preserve |
| ChildContent | [Parameter] RenderFragment?, default null | CardFooter.razor.cs | Preserve |
| GetClasses() | Adds only card-footer | CardFooter.razor.cs | Preserve |
| Root element | One div forwarding AdditionalAttributes, computed Id, class and Style | CardFooter.razor | Preserve |
| Inherited base parameters | Id, Class, Style, AdditionalAttributes and Tooltip properties | BluentUiComponentBase / common component base | Inherited; no redeclaration |
| CSS | .bui-card > .card-footer: flex row, wrap, gap 12px, min-inline-size 0, flex-shrink 0 | src/Bluent.UI/Styles/Components/_card.scss | Parent-owned; no new CSS asset |
| JavaScript | None owned by CardFooter | — | None |
| Localization | No component-owned strings | — | None |
| Package dependency | No new package | — | None |
| Disposable resources | None | — | None |

## Supported composition matrix

| Parent / content | Expected behavior | Test / demo |
| --- | --- | --- |
| Null or empty ChildContent | Plain empty wrapper | DefaultAndEmptyContentRenderOnlyThePresentationalWrapper |
| Multiple native controls | Preserves child order and markup | CallerFragmentPreservesAllChildrenAndTheirSourceOrder |
| Caller id/class/style/ARIA/data/dir/lang | Inherited attributes on wrapper | InheritedAttributesAndLogicalDirectionAreForwardedToTheWrapper |
| Static/composite Card | Parent group semantics; independent child controls allowed | StaticCompositeCardOwnsGroupSemanticsAndFooterControlsStayNative |
| Whole-card action / checkbox / link | Parent owns interaction; nested controls prohibited | InteractiveWholeCardOwnsItsRoleAndFooterDoesNotCreateNestedInteraction and Card family contract |
| Small/Medium/Large and four appearances | Inherited from Card; no footer variants | ParentSizeAndAppearanceDoNotBecomeFooterParameters |
| RTL | Logical placement; DOM/Tab order unchanged | /components/card-footers RTL fixture and browser evidence |
| Narrow host | Existing flex wrap; no new footer breakpoint | /components/card-footers narrow fixture and browser evidence |
| Light/Dark/brand/forced colors/reduced motion | Parent/child-owned behavior, not footer-owned | Card and Button contracts; no CardFooter-specific state |

## Asset and route inventory

| Asset | Path | New / changed |
| --- | --- | --- |
| Focused route | src/Bluent.UI.Demo.Pages/Pages/Components/CardFooters.razor | New |
| Shared showcase | src/Bluent.UI.Demo.Pages/Pages/Components/CardFooterShowcase.razor | New |
| Scoped demo CSS | CardFooterShowcase.razor.css | New; only demo layout |
| InteractiveServer probe | src/Bluent.UI.Demo.SSR/Components/Pages/CardFooterInteractiveServerProbe.razor | New |
| Tests | tests/RegexSampleGeneratorTest/CardFooterRenderTests.cs | New |
| Production component CSS / JS / localization | No CardFooter-specific assets | Unchanged |
| Existing 2.x documentation/package assets | Existing consumer documentation and releases | Unchanged |

No component-side source/API, production CSS, JavaScript, localization or package dependency is required for #514. The independently discoverable v3 contract, route, test, evidence, Skill and migration information are the implementation deliverables.
