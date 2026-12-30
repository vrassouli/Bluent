# CardContent — public API and asset inventory (#513)

## Public type

- Assembly/package: Bluent.UI
- Namespace: Bluent.UI.Components
- Type: CardContent
- Source: src/Bluent.UI/Components/CardComponent/CardContent.razor and CardContent.razor.cs
- Base classes: BluentUiComponentBase → BluentComponentBase

## Direct parameter inventory

| Name | CLR type | Nullable | Default | Source |
|---|---|---:|---|---|
| ChildContent | RenderFragment | Yes | null | CardContent.razor.cs |

Reflection is used by CardContentRenderTests to assert that this is the exact declared direct [Parameter] surface.

## Inherited base members

| Member | Origin | Notes |
|---|---|---|
| Id | BluentComponentBase | Computed from unmatched root id or generated. Not a declared CardContent parameter. |
| Class | BluentComponentBase | Combined with intrinsic card-content. |
| Style | BluentComponentBase | Forwarded to the root. |
| AdditionalAttributes | BluentComponentBase | Unmatched HTML/ARIA/data attributes. |
| Tooltip | BluentUiComponentBase | Inherited; wrapper does not independently become focusable. |
| TooltipContent | BluentUiComponentBase | Inherited. |
| TooltipPlacement | BluentUiComponentBase | Inherited. |
| TooltipAppearance | BluentUiComponentBase | Inherited. |
| DisplayTooltipArrow | BluentUiComponentBase | Inherited. |

## Assets and runtime dependencies

| Asset / dependency | Ownership | CardContent-specific addition |
|---|---|---|
| .card-content class | Existing Card child style in _card.scss | None |
| Size / appearance CSS variables | Parent .bui-card | None |
| Theme / focus / forced-colors / motion CSS | Shared parent Card styles and tokens | None |
| JavaScript / JS interop | None | None |
| Localization resources | None | None |
| Fonts / images / icons | Caller-owned content | None |
| Events / callbacks | Caller-owned descendants | None |
| NuGet / package reference | Existing Bluent.UI | None |

The root markup uses AdditionalAttributes, computed Id, GetComponentClass() and Style, followed by caller ChildContent. No separate stylesheet, generated static asset, JS entry point or new package is introduced.

## Parent variant inventory

The design library contains actual editable parent-context variants:
- Parent size: Small, Medium, Large.
- Parent appearance: Filled, FilledAlternative, Outline, Subtle.

Neither property is declared by CardContent. These native Penpot Variant Containers model existing Card variants to show inherited behavior and spacing; they are not exported CLR/API metadata.
