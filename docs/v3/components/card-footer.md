# CardFooter — v3 component reference (#514)

> **Unreleased v3 task implementation.** This document records the source-backed CardFooter contract for the isolated #514 task targeting bluent-v3. It is not a released NuGet API. Consumers of installed 2.x packages must continue to use the existing 2.x Card documentation.

## Identity and sources

| Field | Value |
| --- | --- |
| Issue | [#514](https://github.com/vrassouli/Bluent/issues/514) |
| Parent family | [Card #452](card.md); CardHeader #512 and CardContent #513 define adjacent slot boundaries |
| Package / namespace | Bluent.UI / Bluent.UI.Components |
| Source | src/Bluent.UI/Components/CardComponent/CardFooter.razor(.cs) |
| Parent implementation | src/Bluent.UI/Components/CardComponent/Card.cs |
| Parent styles | src/Bluent.UI/Styles/Components/_card.scss |
| Showcase | /components/card-footers — CardFooterShowcase.razor |
| InteractiveServer probe | /compatibility/card-footer-server |
| Focused tests | tests/RegexSampleGeneratorTest/CardFooterRenderTests.cs |
| Design/API contract | [CARDFOOTER-DESIGN-AND-API-CONTRACT.md](../design/CARDFOOTER-DESIGN-AND-API-CONTRACT.md) |
| API / asset inventory | [CARDFOOTER-API-ASSET-INVENTORY.md](../design/CARDFOOTER-API-ASSET-INVENTORY.md) |
| Migration | [M90](../design/MIGRATION-IMPACT-LEDGER.md) |
| Evidence | [Issue #514 evidence](../quality/evidence/issue-514/README.md) |
| Task Skill | [CardFooter Skill](../../../.agents/skills/bluent-v3-cardfooter/SKILL.md) |

## Public API

CardFooter is an optional composition slot at the end of a Card. It renders caller-supplied actions or other content into one wrapper.

| Direct parameter | CLR type | Default | Contract |
| --- | --- | --- | --- |
| ChildContent | RenderFragment? | null | Caller-owned footer fragment. Children render in declaration/source order. |

This is the complete direct Parameter surface. No Size, Appearance, Orientation, Disabled, OnClick, Href, selection, action callback or keyboard parameter is declared by CardFooter.

Inherited members are supplied by BluentUiComponentBase, including Id, Class, Style, AdditionalAttributes, Tooltip, TooltipContent, TooltipPlacement, TooltipAppearance and DisplayTooltipArrow. The shared base resolves Id; it is not a CardFooter-specific direct parameter. Caller-provided id, aria-*, data-*, dir and lang attributes are forwarded through the existing root attribute behavior.

## Rendering and composition

- The root is one plain div.card-footer with the computed id, combined class, supplied style and unmatched attributes.
- ChildContent is rendered as supplied. Null or an empty fragment leaves an empty wrapper; no placeholder, separator, default action, minimum height or empty-state message is synthesized.
- The wrapper does not create a role, tab stop, aria widget state, callback, pointer handler, keyboard handler or focus manager.
- Child Buttons, Links and other caller content keep their own native Blazor/HTML semantics, accessible names, keyboard behavior, disabled state and focus-visible styling.
- CardFooter does not re-order descendants for RTL. Source/DOM order remains the keyboard order.

### Parent Card owns layout and appearance

The existing parent selector .bui-card > .card-footer supplies the current layout:

| CSS property | Existing value | Ownership |
| --- | --- | --- |
| display | flex | Footer layout |
| min-inline-size | 0 | Allows the slot to shrink inside the parent |
| flex-shrink | 0 | Prevents the footer row itself from collapsing |
| flex-direction | row | Logical row layout; browser direction determines inline direction |
| flex-wrap | wrap | Child controls may reflow onto additional lines |
| gap | 12px | Inter-child spacing |

No new footer-specific CSS file, variable, token, breakpoint or public layout parameter is required. The outer spacing between Card slots continues to come from the Card parent's gap/padding size (Small 8px, Medium 12px, Large 16px). CardFooter does not create a background, border, elevation, separator, padding or transition of its own.

CardAppearance remains Filled, FilledAlternative, Outline or Subtle, and CardSize remains Small, Medium or Large; those are parent values, not footer variants. Card and its theme tokens own light/dark/brand surface treatment, reduced motion, forced-colors treatment, and root-level interaction states.

## Semantic and keyboard boundary

| Parent composition | Parent root | Footer behavior |
| --- | --- | --- |
| Static / composite | div[role=group] | Independent native footer controls are allowed. |
| Whole-card action | div[role=button][tabindex=0] | Do not nest an independently interactive footer descendant. |
| Selectable Card | div[role=checkbox][tabindex=0] with aria-checked | Do not nest an independently interactive footer descendant. |
| Linked Card | Native a[href] | Do not nest another interactive control in the link. |

Use a static/composite Card when the footer contains its own Buttons or Links. Never place nested interactive descendants in an active whole-card action, selectable Card or linked Card. The parent Card contract owns those semantics and keyboard interactions. Child control Tab order follows DOM order, including in RTL: only logical visual placement changes.

CardFooter itself is not an action and is never a keyboard stop. A Tooltip inherited from the common base does not grant the wrapper independent focusability; tooltip discovery must follow the actual parent or child focus model.

## Demo coverage

The focused /components/card-footers InteractiveAuto showcase covers:

- A static/composite Card with Cancel, Save draft and Publish actions and a live action counter.
- A narrow parent host with longer action labels to demonstrate the existing wrap behavior.
- The same footer composition under parent Small/Medium/Large sizes and Filled/FilledAlternative/Outline/Subtle appearances.
- Persian fa RTL content with a native action row and an explicit source/Tab-order explanation.
- An empty footer slot and the parent-versus-child semantic ownership rules.

The same showcase is reused by the production InteractiveServer probe at /compatibility/card-footer-server.

## Fluent 2 mapping

CardFooter follows the compositional Card pattern: actions remain in a footer region of the parent surface, spacing is consistent, and native controls retain clear independent names and focus feedback. The implementation preserves Bluent's existing Blazor RenderFragment surface rather than importing React-only props or inventing a second Card layout system. Fluent 2 usage reference: [Card](https://fluent2.microsoft.design/components/web/react/core/card/usage/).

## Validation and evidence

Run from the repository root:

    dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj -c Release --no-restore --filter FullyQualifiedName~CardFooterRenderTests
    dotnet build src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj -c Release --no-restore -warnaserror
    dotnet build src/Bluent.UI.Demo.SSR/Bluent.UI.Demo.SSR.csproj -c Release --no-restore -warnaserror
    python scripts/quality/check_v3_docs_contract.py
    python scripts/quality/check_v3_skill_contract.py
    python scripts/quality/check_markdown_links.py
    dotnet build Bluent.sln -c Release --no-restore -warnaserror
    dotnet test Bluent.sln -c Release --no-build

Chrome and Edge probes pass 19/19 assertions each for WebAssembly and production InteractiveServer (76/76 total), with 12 desktop/RTL/320px screenshots. Mouse clicks and browser-emulated touch taps are included; touch emulation is not physical device acceptance. Browser acceptance records browser, viewport and actual render mode. Check the action callback counter, child focus sequence, RTL, 320px and narrow-host reflow, parent size/appearance inheritance, and zero horizontal overflow. Browser-emulated forced-colors or reduced-motion is not native OS Contrast Themes acceptance. DOM/AX inspection is not spoken screen-reader testing; no physical touch-device or spoken assistive-technology result is claimed unless directly recorded.

The v3 implementation remains unreleased. Existing 2.x docs, source, package assets and NuGet consumers are unchanged.
