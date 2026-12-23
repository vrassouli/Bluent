# Card — v3 implementation record (#452)

> **Integrated into the unreleased v3 line.** Issue #452 is closed; PR [#591](https://github.com/vrassouli/Bluent/pull/591) was squash-merged into `bluent-v3` on 2026-12-05 as `09e1a6aa7b0ed58a96209cf49015d4b810084cbf`. Card remains unreleased until the separate Bluent v3 release decision; released 2.x guidance remains authoritative. The Figma API/interaction/variant/RTL boards received delegated AI technical review and remain **AI REVIEWED · V3 PROPOSAL**; Segoe UI typography, native OS/AT and pixel-diff parity remain unverified.

## Identity

| Field | Value |
|---|---|
| Family / issue | Card / [#452](https://github.com/vrassouli/Bluent/issues/452) |
| Task branch / target | `v3/issue-452-card` → `bluent-v3` |
| Package / namespace | `Bluent.UI` / `Bluent.UI.Components` |
| Main source | `src/Bluent.UI/Components/CardComponent/Card.cs` |
| Child source | `CardHeader`, `CardContent`, `CardPreview`, `CardFooter`, `CardFloatingAction` under `CardComponent/` |
| Styles / JS | `Styles/Components/_card.scss`; `Bluent.UI.Scripts/src/Card/CardKeyboard.ts` |
| Showcase | `/components/cards`; `src/Bluent.UI.Demo.Pages/Pages/Components/Cards.razor` |
| Renderer tests | `tests/RegexSampleGeneratorTest/CardRenderSemanticsTests.cs` |
| Public API maturity | Source-backed task-branch implementation; not released |

## Public API and inherited surface

`Card` inherits `BluentUiComponentBase`. Its direct public parameters are:

| Parameter | Type | Default | Contract |
|---|---|---|---|
| `Orientation` | `CardOrientation` | `Vertical` | Vertical or horizontal layout |
| `Size` | `CardSize` | `Medium` | Small, medium or large spacing |
| `Appearance` | `CardAppearance` | `Filled` | Filled, filled-alternative, outline or subtle |
| `ChildContent` | `RenderFragment?` | `null` | Caller-owned composed content |
| `OnClick` | `EventCallback` | default | Whole-surface action when no `Href` exists |
| `Selected` | `bool` | `false` | Current selected value |
| `SelectedChanged` | `EventCallback<bool>` | default | Opts into checkbox behavior and receives the next value |
| `Href` | `string?` | `null` | Non-empty value renders a native anchor |

Inherited members are `Id`, `Class`, `Style`, `AdditionalAttributes`, `Tooltip`, `TooltipContent`, `TooltipPlacement`, `TooltipAppearance` and `DisplayTooltipArrow`. `AdditionalAttributes` are normally forwarded to the root. Card owns and filters `id`, `href`, `disabled`, `role`, and generated interaction attributes so a captured attribute cannot silently replace its navigation or accessibility contract.

The direct child API is:

| Child | Parameters / slots | Purpose |
|---|---|---|
| `CardHeader` | `Image`, `Header`, `Description`, `Action` (`RenderFragment?`); `ContextualAction` (`bool`) | Header metadata, optional image and an independently operable action |
| `CardContent` | `ChildContent` (`RenderFragment?`) | Main body |
| `CardPreview` | `ChildContent`, `Logo` (`RenderFragment?`) | Preview and optional logo overlay |
| `CardFooter` | `ChildContent` (`RenderFragment?`) | Footer content, commonly independent actions |
| `CardFloatingAction` | `ChildContent` (`RenderFragment?`) | Floating child content anchored to the card |

Enums retain their existing values: `CardOrientation` = `Vertical` / `Horizontal`; `CardSize` = `Small` / `Medium` / `Large`; `CardAppearance` = `Filled` / `FilledAlternative` / `Outline` / `Subtle`. `ActionCard` / `ActionCardGroup` are separate families.

## Semantic and keyboard contract

| Use | Root semantics | Keyboard behavior |
|---|---|---|
| Static or composite content | `div[role=group]` | Root is not in the tab order; child controls keep their normal order and behavior |
| Whole-card action (`OnClick`) | `div[role=button][tabindex=0]` | Enter activates on keydown; Space activates on keyup without page scrolling |
| Selectable (`SelectedChanged`) | `div[role=checkbox][tabindex=0]` with `aria-checked` | Space toggles selected value |
| Link (`Href`) | Native `a[href]` | Native link navigation and browser keyboard behavior |

`Href` takes precedence over root-action semantics. If both `Href` and `OnClick` are supplied, the anchor retains native navigation and `OnClick` may observe activation; selection is not interactive for a link. Do not combine `SelectedChanged` with `Href`.

A whole-surface action disabled using the inherited HTML `disabled` attribute in `AdditionalAttributes` does not invoke its callback, exposes `aria-disabled=true`, leaves sequential focus (`tabindex=-1`) and receives the disabled class. A disabled link loses its destination, retains `role=link`, and leaves sequential focus. Card has no dedicated `Disabled` parameter.

**Composition boundary:** static/composite cards may contain independently operable Buttons and Links in their header/footer. Do not put interactive descendants inside an `OnClick`, selectable or `Href` card, because the whole surface owns that interaction model.

A static card with a Tooltip becomes keyboard reachable so its inherited focus-triggered tooltip can be discovered. A caller-provided root `tabindex` is preserved in this static/tooltip case.

## Styling, themes, RTL and responsive behavior

- Existing appearance, size and orientation classes are retained. No public token family is added.
- CSS consumes existing neutral background/foreground/stroke, brand and radius tokens; active surfaces have hover and pressed feedback.
- Focus-visible uses a 2px outline and 2px offset. Dark mode resolves an alternate existing brand focus role.
- Reduced-motion preference removes the Card transition.
- Browser forced-colors uses system `Canvas`, `CanvasText`, `Highlight` and `GrayText`. Emulation is not native Windows Contrast Themes acceptance.
- Layout uses logical inline/block margins and insets for RTL. DOM order and keyboard order are never reversed.
- Content uses `min-inline-size: 0`, `max-inline-size: 100%` and wrapping safeguards. The host owns responsive breakpoints and page-level overflow policy.

## Fluent 2 mapping and Bluent-specific decisions

The surface and its filled/outlined/subtle treatments follow Fluent 2 Card concepts. The v3 implementation adapts the existing Bluent composition slots, four appearances and three sizes instead of copying React-only props.

Semantics follow the actual interaction: static content is a group, one action is button-like, selection is checkbox-like, and a destination is a native link. This is a Blazor-native contract over existing `EventCallback` and `EventCallback<bool>` APIs. Fluent React-specific `focusMode`, managed focus and roving navigation are not added. The card does not invent loading, error or empty-state parameters; callers compose those states through `ChildContent`.

This record does not claim exact upstream API or pixel identity. See the [Fluent 2 Card usage guidance](https://fluent2.microsoft.design/components/web/react/core/card/usage/).

## Demo and local verification

- Interactive showcase: `src/Bluent.UI.Demo.Pages/Pages/Components/Cards.razor` at `/components/cards`.
- Focused renderer tests: `tests/RegexSampleGeneratorTest/CardRenderSemanticsTests.cs`.
- Focused tests: `dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter FullyQualifiedName~CardRenderSemanticsTests`.
- JS bundles: `Set-Location src/Bluent.UI.Scripts; npm run build`.
- Sass: `npx --yes sass@1.93.2 --silence-deprecation=import,global-builtin,color-functions,legacy-js-api --no-source-map src/Bluent.UI/Styles/Components/components.scss src/Bluent.UI/Styles/Components/components.css`.
- Library and showcase builds: `dotnet build src/Bluent.UI/Bluent.UI.csproj --configuration Release --no-restore -warnaserror` and `dotnet build src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj --configuration Release --no-restore -warnaserror`.


Observed local evidence (2026-12-05):

- Focused HtmlRenderer tests: **10/10**; full Release solution tests: **427/427**.
- Full Release solution build: **0 warnings / 0 errors**. Dedicated Bluent.UI, Demo.Pages and Demo.SSR Release builds also pass with zero warnings/errors.
- Sass source compiled and the component CSS bundle/minified asset regenerated; TypeScript/webpack ESM and Global bundles built successfully.
- Real browser matrix against the live Bluent host: **96/96** across Chrome and Edge, each in WebAssembly and production-published InteractiveServer (**24/24 per cell**). Each cell checks composition/child controls, Chromium Accessibility Tree roles/names, pointer and keyboard callbacks, Enter/Space semantics, checkbox selection, native link/disabled behavior, Tab order, focus-visible styling, 320px overflow, RTL, forced-colors emulation, reduced-motion and browser runtime/network errors. Four JSON reports and twenty PNG captures are retained under `docs/v3/quality/evidence/BLUENT-CARD-*`.
- `check_v3_docs_contract.py` and `check_v3_skill_contract.py` both pass with zero findings/errors; `git diff --check` passes.
- The showcase uses inline SVG samples so the WebAssembly and published Server hosts do not depend on unbundled demo asset paths.

Evidence boundaries: browser forced-colors/reduced-motion are Chromium emulation, not native Windows Contrast Themes; Chromium AX-tree inspection is not spoken screen-reader acceptance. Screenshots are diagnostic captures, not a pixel-diff baseline or independent human visual sign-off. Card owns no localized display strings or culture-sensitive formatting, so a separate culture-format matrix is not applicable; caller-provided content remains caller-owned. Figma fallback boards received delegated technical review on 2026-12-05 and are labeled **AI REVIEWED · V3 PROPOSAL** for API, semantics, interaction states, variants, keyboard/focus, RTL and responsive parity. Roboto remains a temporary preview because Segoe UI was unavailable; typography is not approved. Native OS/assistive-technology acceptance, pixel-diff certification and independent human design sign-off are not claimed. Issue #452 is closed and PR #591 is merged into `bluent-v3` as `09e1a6aa7b0ed58a96209cf49015d4b810084cbf` (2026-12-05). Card remains part of the unreleased v3 line; this is not a stable release or NuGet publication.
## Migration and compatibility

Whitespace-only `Href` is treated as absent in v3 (`IsNullOrWhiteSpace`); v2 used `IsNullOrEmpty`, so a whitespace-only value no longer creates a link.


No direct public parameter or enum value is removed. Root output changes by interaction mode: static cards gain `role=group`; whole-card actions gain explicit button semantics and keyboard behavior; selectable cards gain checkbox semantics and selected state; `Href` renders a native anchor. Disabled links lose navigation and keyboard focus. Consumers relying on exact root-tag snapshots, injecting root `role`/navigation through `AdditionalAttributes`, or nesting interactive descendants inside whole-card actions need to review those assumptions.

All changes are isolated to the v3 task branch. Released 2.x sources, assets, bundles, packages and deployments are unchanged. See [Card design/API contract](../design/CARD-DESIGN-AND-API-CONTRACT.md), [migration impact M38](../design/MIGRATION-IMPACT-LEDGER.md) and [the Card task Skill](../../../.agents/skills/bluent-v3-card/SKILL.md).

For the complete CardContent slot parameter surface, inherited attributes, parent ownership, interaction boundary and dedicated demo, see the [independent CardContent v3 reference](card-content.md). Existing 2.x consumer guidance remains authoritative for released packages.
