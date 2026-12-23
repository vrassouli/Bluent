# CardPreview — v3 implementation record (#515)

> **Integrated into `bluent-v3` via PR #690 · unreleased.** Issue #515 is closed. This page documents the source-compatible CardPreview composition slot for v3; the existing 2.x Card documentation remains authoritative for released consumers.

## Identity

| Field | Value |
|---|---|
| Package / namespace | Bluent.UI / Bluent.UI.Components |
| Parent family | Card (#452) |
| Source | src/Bluent.UI/Components/CardComponent/CardPreview.razor and .razor.cs |
| Parent styles | src/Bluent.UI/Styles/Components/_card.scss |
| Focused tests | tests/RegexSampleGeneratorTest/CardPreviewRenderTests.cs |
| InteractiveAuto showcase | /components/card-previews |
| Production InteractiveServer probe | /compatibility/card-preview-server |
| Owned design | Bluent v3 Design System, page 114 (9496bca2-43d8-8054-8009-1b383265fd75), board 9496bca2-43d8-8054-8009-1b38566a3f86 |

## Public API

CardPreview declares exactly two direct parameters. Both are optional RenderFragment slots.

| Parameter | Type | Default | Responsibility |
|---|---|---|---|
| ChildContent | RenderFragment? | null | Caller-owned preview media or content |
| Logo | RenderFragment? | null | Optional caller-owned logo/mark rendered in an overlay |

The component inherits the common Bluent UI base surface: Id, Class, Style, AdditionalAttributes, Tooltip, TooltipContent, TooltipPlacement, TooltipAppearance and DisplayTooltipArrow. These are inherited members, not new CardPreview-specific parameters.

The root remains one plain div.card-preview. ChildContent renders first. When Logo is not null, a sibling div.logo overlay renders after the media. Empty or omitted slots do not create placeholder content.

## Composition and visual ownership

CardPreview must be a direct child of Card. It does not render a standalone card surface.

- Card owns the outer border, radius, shadow, background, appearance, size, orientation, theme and root interaction semantics.
- CardPreview owns only the media region, media clipping boundary and optional logo placement.
- The vertical preview width follows the parent content width. Its height and aspect ratio come from the caller's media/content; no fixed vertical ratio is imposed.
- The current horizontal Card layout assigns its direct preview a 64 × 64px slot.
- The preview has no independent size, appearance, orientation, disabled, selected, href, focus or event API.

The parent Card currently supplies Small/Medium/Large spacing (8/12/16px), Filled/FilledAlternative/Outline/Subtle appearance and Vertical/Horizontal orientation. CardPreview consumes those parent styles without duplicating the values.

## Media fit and clipping

The preview wrapper clips overflowing descendants. Common direct media elements (img, picture > img, video, canvas and svg) are block-level and constrained to the preview's available inline size. This prevents accidental horizontal escape while preserving intrinsic proportions.

The wrapper does not impose an aspect ratio, fixed vertical height, object-fit: cover, crop position or image URL. The caller chooses those details according to the media.

The Logo overlay retains the existing source dimensions: 32 × 32px, 12px from logical inline-start and block-end. No Logo size or placement parameter is introduced.

When the preview is the first vertical Card child, its leading block corners follow the Card radius. In horizontal Card layout, the inline-start corners follow the Card radius. Logical corner properties preserve the same geometry in RTL.

## Accessibility and interaction contract

CardPreview is presentational. It adds no role, tabindex, keyboard handler, click callback, selection state or live-region behavior.

- Informative images and SVGs need caller-provided alternative text or an accessible name.
- Decorative logo marks should be hidden from the accessibility tree by the caller.
- A static/composite Card may contain preview content and separate native actions.
- A whole-card action, selectable Card or linked Card is the single interaction owner; do not nest independently interactive descendants inside it.
- The focusable/actionable/selected/link/disabled semantics belong to the parent Card. CardPreview never becomes a second focus stop.

The common Tooltip members are inherited, but the plain preview wrapper does not add keyboard focusability. Prefer the parent's Tooltip/interaction surface when a keyboard-discoverable tooltip is needed.

## Themes, state and responsive behavior

Preview media and Logo inherit the host's active Light/Dark/brand tokens through their content and parent Card. CardPreview introduces no private color, border, elevation, motion or focus tokens. Parent Card retains its existing hover/pressed/focus-visible, disabled, forced-colors and reduced-motion behavior.

At narrow widths, the preview shrinks to the available Card inline size and clips overflow. The host remains responsible for page-level responsive layout. DOM order and keyboard order are never reversed for RTL.

## Fluent 2 alignment

Fluent 2 uses CardPreview as the Card's prominent media region and a separate optional logo slot. Bluent preserves that composition model while retaining its existing Blazor RenderFragment API and existing parent Card interaction contract. It does not copy React-only focusMode or introduce an independent Preview focus model.

References: [Fluent 2 Card usage](https://fluent2.microsoft.design/components/web/react/core/card/usage), [Fluent UI React Card package](https://github.com/microsoft/fluentui/tree/master/packages/react-components/react-card).

## Migration and compatibility

M93 is additive documentation, focused tests and showcase coverage plus a parent-owned SCSS improvement for media fitting/clipping. No CardPreview CLR parameter, component type, JavaScript module, localization resource, NuGet dependency or package ID changes.

Existing 2.x source, documentation, assets, Dev, main, stable releases, deployments and NuGet packages remain untouched. Do not recommend the unreleased v3 API to installed 2.x consumers.

## Acceptance status

The current source-derived contract and focused renderer suite are recorded in [Issue #515 evidence](../quality/evidence/issue-515/README.md). Browser parity and exact-head hosted CI are recorded there. PR #690 is merged, Issue #515 is closed and Project #5 Status is Done; final-head WebKit cancellation and earlier successful implementation-head WebKit evidence are distinguished explicitly.
