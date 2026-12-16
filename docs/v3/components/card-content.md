# CardContent — v3 component reference (#513)

> **Unreleased v3 task-branch implementation.** This reference describes CardContent on v3/issue-513-cardcontent, targeting bluent-v3. It is not a released v3 API or NuGet package. Existing 2.x consumer references remain authoritative for installed packages.

## Identity and sources

| Field | Value |
|---|---|
| Issue | [#513](https://github.com/vrassouli/Bluent/issues/513) |
| Parent family | [Card #452](card.md), merged into bluent-v3 |
| Package / namespace | Bluent.UI / Bluent.UI.Components |
| Source | src/Bluent.UI/Components/CardComponent/CardContent.razor(.cs) |
| Parent style | src/Bluent.UI/Styles/Components/_card.scss |
| Demo | /components/card-contents (InteractiveAuto) |
| Shared demo | CardContentShowcase.razor(.css) |
| Server probe | /compatibility/card-content-server (InteractiveServer) |
| Renderer tests | tests/RegexSampleGeneratorTest/CardContentRenderTests.cs |
| Design/API contract | [CARDCONTENT-DESIGN-AND-API-CONTRACT.md](../design/CARDCONTENT-DESIGN-AND-API-CONTRACT.md) |
| API/asset inventory | [CARDCONTENT-API-ASSET-INVENTORY.md](../design/CARDCONTENT-API-ASSET-INVENTORY.md) |
| Migration | [M87](../design/MIGRATION-IMPACT-LEDGER.md) |
| Evidence | [Issue #513 evidence](../quality/evidence/issue-513/README.md) |
| Task Skill | [CardContent Skill](../../../.agents/skills/bluent-v3-cardcontent/SKILL.md) |

## Public API

CardContent is a Blazor composition slot. It renders caller-supplied body content in one div.card-content wrapper.

| Direct parameter | Type | Default | Contract |
|---|---|---|---|
| ChildContent | RenderFragment? | null | Caller-owned body fragment, rendered in DOM/source order. |

This is the complete direct [Parameter] surface. The component does not declare Size, Appearance, Orientation, Disabled, Selected, Href, OnClick, keyboard, or focus parameters.

Inherited base members include Id, Class, Style, AdditionalAttributes, Tooltip, TooltipContent, TooltipPlacement, TooltipAppearance and DisplayTooltipArrow. Id is resolved by the shared base from the unmatched id attribute (or generated when omitted); it is not a declared CardContent parameter. Common class/style and unmatched HTML attributes are forwarded to the root.

## Rendering and composition

- The root is a plain div with the intrinsic card-content class, computed id, combined class and supplied style; ChildContent is rendered as-is.
- null or an empty fragment produces an empty wrapper. No placeholder, empty-state text, heading or additional DOM is synthesized.
- Caller-owned paragraphs, headings, lists, tables, links, images, Bluent controls and native HTML controls can be composed inside the body.
- The wrapper adds no role, tabindex, aria-checked, keyboard listener, focus management or independent interactive state.
- Additional attributes such as data-*, aria-describedby, dir and lang are forwarded to the slot root. Descendant controls keep their native semantics and source order.

## Parent Card owns layout and appearance

| Parent Card property | Existing values | Ownership |
|---|---|---|
| Size | Small / Medium / Large | Card spacing: 8 / 12 / 16 px; Medium is default. |
| Appearance | Filled / FilledAlternative / Outline / Subtle | Card background, border and surface; Filled is default. |
| Orientation | Vertical / Horizontal | Parent flex direction and composition. |
| Theme / state | Light / Dark / brand host context, hover, pressed, selected, disabled, focus-visible | Parent Card and shared semantic theme tokens. |
| Motion / contrast | Reduced motion and browser forced-colors | Shared Card styles and system color roles. |

CardContent itself adds no size/appearance class, private surface token, border, elevation, padding or transition. Existing parent CSS applies min-inline-size: 0, margin: 0 and overflow-wrap: anywhere to direct .card-content children.

## Semantic and keyboard boundary

Card determines the root interaction mode:

| Parent composition | Parent root | CardContent responsibility |
|---|---|---|
| Static / composite | div[role=group] | Plain body wrapper; independent child controls remain operable. |
| Whole-card action (OnClick) | div[role=button][tabindex=0] | No nested role or focus stop; don't add independently interactive descendants. |
| Selectable (SelectedChanged) | div[role=checkbox][tabindex=0] with aria-checked | No nested checkbox state or keyboard behavior. |
| Link (Href) | Native a[href] | Plain body wrapper; no nested interactive descendants. |
| Disabled action | Parent action semantics with aria-disabled=true and tabindex=-1 | No disabled state of its own; parent suppresses activation. |
| Disabled link | Parent role=link with aria-disabled=true and tabindex=-1; href omitted | No link role, href or focus stop of its own. |

Never put buttons, links, inputs or other independently interactive descendants inside a Card acting as a whole-surface button, selectable checkbox or link. Choose a static/composite Card when the body contains its own controls. This matches the completed parent [Card contract](card.md) and [CardHeader contract](card-header.md).

Tooltip API members are inherited, but CardContent does not add a tab stop. Do not assume a tooltip on a plain body wrapper makes that wrapper keyboard-focusable; use the parent Card's tooltip/accessible interaction model when the whole surface is intended to expose it.

## RTL, responsive and accessibility

- Content direction can come from the document or be expressed on the slot using dir / lang; the demo includes Persian dir="rtl" lang="fa".
- DOM order is never reversed for RTL. Child controls retain natural source and keyboard order.
- The slot remains shrinkable inside its parent; existing Card CSS safely wraps long unbroken content.
- Use semantic caller markup: meaningful heading levels, descriptive link names, lists and correctly labelled controls. The wrapper does not invent a landmark or heading.
- Disabled action and disabled link behavior stay on the Card root; the body wrapper is not separately disabled or focusable.
- The slot introduces no animation, focus ring or pointer interaction. Parent Card owns reduced-motion, focus-visible and forced-colors styling. Descendant controls own their native interaction behavior.

## Fluent 2 mapping

The main-body region follows Fluent 2 Card composition: a neutral content region within a parent-owned Card surface. This Blazor-native composition wrapper preserves Bluent's existing API rather than introducing independent density, selection state or managed focus.

## Demo and validation

- /components/card-contents is the focused InteractiveAuto showcase.
- CardContentShowcase.razor is shared with the production InteractiveServer compatibility probe.
- The showcase covers simple and rich body fragments, independent Button/Link descendants in a static Card, an empty slot, parent sizes/appearances, Persian RTL, long unbroken content and parent/child semantic ownership.
- Eleven focused renderer/reflection tests verify the direct parameter surface, empty/default rendering, fragment order, inherited attributes, parent static/action/selectable/link/disabled semantics and all existing parent size/appearance combinations.
- Real Chrome/Edge browser probes pass 96/96 assertions across WebAssembly and production InteractiveServer. Each of the four combinations has retained JSON and screenshot evidence in the issue-513 evidence directories.

The release boundary is unchanged: v3 task-branch artifacts are not a stable NuGet release; no 2.x source, docs, package, deployment or release is changed by this issue.
