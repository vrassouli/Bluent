# Card — design and API contract (#452)

## Decision and intent

Card remains a composable information surface. The root receives one interaction model only when the caller opts in:

- Static or multi-action content: semantic group; the child actions remain separately operable.
- One whole-card action: button-like root, with Enter and Space behavior.
- Selectable content: checkbox-like root, with selected state exposed through `aria-checked`.
- Destination: native anchor and browser-owned link behavior.

This avoids the invalid nested-control pattern where a card is a button/link and also contains buttons, links or inputs. Header/footer actions are supported in the static/composite model.

## Design provenance

Penpot remains preferred for the owned **Bluent v3 Design System** file, but the Penpot plugin tab was suspended and returned no usable session during this task. The repository workflow authorizes Figma as fallback when the correct Penpot workspace is unavailable.

Editable fallback file: [Bluent v3 working design file](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc).

The Starter plan already had its three-page limit. No existing page was removed, renamed or moved. Three new editable boards were appended at non-overlapping positions on the existing page `01 · CSS & token decision matrix (#417)` (page node `14:2`):

| Board | Figma node | Contents |
|---|---|---|
| Anatomy and API | `161:2` | Editable Card surface specimen, header/preview/body/footer anatomy, direct and inherited API inventory |
| Appearance, density and themes | `161:79` | Four appearances, three sizes, vertical/horizontal orientation, Light/Dark source theme samples, forced-colors sample |
| Interaction, accessibility and RTL | `161:145` | Static/action/checkbox/link root models, keyboard contract, disabled state, composition boundaries, RTL/responsive rules |

The editable Card surface specimen component is node `161:10` within the anatomy board.

The Figma file did not expose Segoe UI in the available font list, although the product CSS uses Segoe UI as its primary font. Editable board labels therefore use Roboto as a temporary preview fallback. This is explicitly called out on the visual board and is **not typography approval** or a pixel-parity claim. On 2026-12-05, the three boards received a delegated technical design review for the source-derived API, component anatomy, four root interaction models, appearance/size/orientation matrix, keyboard/focus and disabled contracts, composition boundaries, RTL and 320px responsive constraints. They are labeled **AI REVIEWED · V3 PROPOSAL**; the typography and pixel-diff limits remain open. This review is not an independent human sign-off.

## Source audit

Primary sources:
- `src/Bluent.UI/Components/CardComponent/Card.cs`
- `CardHeader.razor.cs`, `CardContent.razor`, `CardPreview.razor.cs`, `CardFooter.razor`, `CardFloatingAction.razor`
- `src/Bluent.UI/Components/BluentUiComponentBase.cs`
- `src/Bluent.Core/BluentComponentBase.cs`
- `src/Bluent.UI/Styles/Components/_card.scss`
- `src/Bluent.UI.Scripts/src/Card/CardKeyboard.ts`

Direct root API: `Orientation`, `Size`, `Appearance`, `ChildContent`, `OnClick`, `Selected`, `SelectedChanged`, `Href`. Inherited component parameters include `Class`, `Style`, `AdditionalAttributes`, `Tooltip`, `TooltipContent`, `TooltipPlacement`, `TooltipAppearance`, `DisplayTooltipArrow`; `Id` is exposed by the base component. No new public parameter or enum value is introduced.

## Interaction and accessibility mapping

| Model | DOM and accessibility | Keyboard / disabled behavior |
|---|---|---|
| Static/composite | `div[role=group]` | Root normally not tabbable; descendant actions retain native focus and keyboard semantics |
| Whole-card action | `div[role=button]`, `tabindex=0` | Enter on keydown; Space on keyup; disabled exposes `aria-disabled`, is not activated and has `tabindex=-1` |
| Selectable | `div[role=checkbox]`, `aria-checked` from `Selected` | Space toggles through `SelectedChanged`; disabled follows the whole-action disabled contract |
| Link | Native `a[href]` | Browser-owned native link navigation; disabled removes `href` and sequential focus while retaining unavailable-link semantics |

A tooltip-bearing static card is made keyboard reachable because the shared tooltip trigger listens for focus; caller-provided root `tabindex` remains respected. Card's inherited `disabled` HTML attribute is supplied through `AdditionalAttributes`; there is no dedicated `Disabled` parameter.

`Href` takes precedence over button/checkbox root semantics. A consumer must not nest interactive descendants inside an active whole-card action or link. A static composite card remains the supported composition when header/footer contain distinct actions.

The implementation does not add React-only `focusMode`, roving tabindex, arrow-key navigation, a focus trap, or new managed focus lifecycle. Loading, error and empty states are caller-composed content, not new Card modes.

## Visual contract

- Preserve `Filled`, `FilledAlternative`, `Outline` and `Subtle`; preserve `Small`, `Medium`, `Large`; preserve `Vertical` and `Horizontal`.
- Reuse the current semantic theme variables; do not create global tokens or mutate #418 foundation variables.
- Keep visible hover, pressed and focus-visible feedback for active surfaces; focus uses a 2px outline with 2px offset.
- Respect dark theme, `prefers-reduced-motion` and browser `forced-colors`. Forced-colors styling maps to system Canvas/CanvasText/Highlight/GrayText.
- RTL uses logical margins/insets/borders; the visual arrangement may mirror, but DOM and keyboard order do not.
- Keep min-inline-size at zero and content wrapping safe. The host owns breakpoints rather than forcing a component-level mobile threshold.

## Source theme values

The default theme CSS supplies (reference values, not new tokens):

| Role | Light | Dark |
|---|---|---|
| Neutral background 1 | `#FFFFFF` | `#292929` |
| Neutral background 2 | `#FAFAFA` | `#1F1F1F` |
| Neutral foreground 1 | `#242424` | `#FFFFFF` |
| Neutral foreground 3 | `#616161` | `#ADADAD` |
| Neutral stroke 1 | `#D1D1D1` | `#666666` |
| Brand background | `#1267B4` | `#18599B` |

Radius tokens map Small/Medium/Large to 2px/4px/6px. Card spacing is 8px/12px/16px. These values are read from `bluent.ui.theme.default.css`; the component CSS consumes existing variables instead of hardcoding a new token system.

## Fluent 2 mapping and Bluent-specific decisions

The surface/card anatomy and filled, alternate, outline and subtle treatments align with Fluent 2 Card concepts. The implementation is not a React port and does not claim exact API or pixel identity. It preserves the existing Bluent compound child components and uses Blazor-native interaction semantics through the current callback API. Native anchors own navigation; selectable cards use checkbox semantics because selection is a toggle state, not a navigation action.

Upstream reference: [Fluent 2 Card usage](https://fluent2.microsoft.design/components/web/react/core/card/usage/).

## Acceptance boundary

The three editable boards were inspected for frame integrity and legibility and received delegated technical review on 2026-12-05; their canvas labels now read **AI REVIEWED · V3 PROPOSAL**. This acceptance is limited to the API, semantics, interaction states, composition, variant matrix, keyboard/focus, disabled behavior, RTL and responsive contract. It is not separate human design sign-off, typography approval or pixel-diff certification.

Current local engineering evidence is documented in [the canonical Card reference](../components/card.md): the Chrome/Edge × WebAssembly/production InteractiveServer matrix passes 96/96 assertions, including 320px, RTL, accessibility-tree, keyboard, reduced-motion and browser-emulated forced-colors checks. These are behavior/layout captures, not a screenshot pixel-diff baseline or independent visual approval. Native Windows Contrast Themes, spoken assistive technology and independent human design sign-off remain unverified; browser emulation must not be presented as native OS/AT certification.
