# CardFloatingAction — API and asset inventory (#516)

## Source files

| Responsibility | File |
|---|---|
| Razor wrapper | `src/Bluent.UI/Components/CardComponent/CardFloatingAction.razor` |
| Component parameters / CSS class | `src/Bluent.UI/Components/CardComponent/CardFloatingAction.razor.cs` |
| Parent Card model / semantics | `src/Bluent.UI/Components/CardComponent/Card.cs` |
| Parent Card layout / floating offset | `src/Bluent.UI/Styles/Components/_card.scss` |
| Component namespace | `Bluent.UI.Components` |
| Focused regression | `tests/RegexSampleGeneratorTest/CardFloatingActionRenderTests.cs` |
| InteractiveAuto route | `src/Bluent.UI.Demo.Pages/Pages/Components/CardFloatingActions.razor` |
| Shared showcase | `src/Bluent.UI.Demo.Pages/Pages/Components/CardFloatingActionShowcase.razor` |
| Production Server route | `src/Bluent.UI.Demo.SSR/Components/Pages/CardFloatingActionInteractiveServerProbe.razor` |

## Direct public API

| Member | CLR type | Default | Notes |
|---|---|---|---|
| ChildContent | `RenderFragment?` | `null` | The only direct component parameter; no generated placeholder when omitted |

## Inherited public surface

| Member | Declared by / ownership | Notes |
|---|---|---|
| Id | Bluent component base | Root identity; unmatched `id` is recognized by the base |
| Class | Bluent component base | Composed with `card-floating-action` |
| Style | Bluent component base | Applied to the wrapper |
| AdditionalAttributes | Bluent component base | Caller attributes on the wrapper |
| Tooltip | Bluent UI base | Inherited tooltip content |
| TooltipContent | Bluent UI base | Inherited content fragment |
| TooltipPlacement | Bluent UI base | Defaults to Top |
| TooltipAppearance | Bluent UI base | Defaults to Default |
| DisplayTooltipArrow | Bluent UI base | Defaults to false |

No child-specific Size, Appearance, Orientation, Disabled, Selected, Href, OnClick, Offset, Position, Role, TabIndex or keyboard parameter exists.

## Parent-owned style contract

The parent Card root is the positioning context. Its direct child selector owns:
- `position: absolute`
- `z-index: 1`
- `inset-block-start: 4px`
- `inset-inline-end: 4px`

Card remains owner of root semantics, focus, keyboard, disabled behavior, size, appearance, orientation, surface, radius, theme and state. The child stylesheet introduces no separate token, icon, localization, JS module or asset.

## Native content and accessibility

The wrapper is one plain div. A caller-provided Button/Link inside it owns its native role, accessible name, focus/keyboard/pointer/touch behavior and disabled/pressed state. If the fragment has interactive descendants, the Card must use its static/composite mode rather than OnClick, SelectedChanged or Href.
