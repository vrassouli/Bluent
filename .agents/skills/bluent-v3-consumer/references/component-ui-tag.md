# Tag — Bluent 3.0.0 consumer reference

> Contract baseline: v3.0.0 (1886403f11e4c547d9b394b0d269e743c15f3dd5).
> API tables are generated from the compiled public-contract snapshot.

## Tag

- Package: Bluent.UI
- Namespace: Bluent.UI.Components
- CLR type: Bluent.UI.Components.Tag
- Family: Tag
- Demo route: /components/tags
- Consumer role: standalone-component
- Composition: No parent component is declared by the audited consumer contract.

### Direct parameters

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| DismissButtonAriaLabel | String | parameter | No | Not explicitly initialized in source |
| Dismissable | Boolean | parameter | No | Not explicitly initialized in source |
| Icon | System.Nullable`1<Bluent.UI.Icons.IconDefinition> | parameter | No | Not explicitly initialized in source |
| OnClick | Microsoft.AspNetCore.Components.EventCallback | event-callback | No | Not explicitly initialized in source |
| OnDismiss | Microsoft.AspNetCore.Components.EventCallback | event-callback | No | Not explicitly initialized in source |
| Title | String | parameter | No | default! |
### Inherited Bluent and framework parameters

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| DisplayTooltipArrow | Boolean | parameter | No | Not explicitly initialized in source |
| Tooltip | String | parameter | No | Not explicitly initialized in source |
| TooltipAppearance | Bluent.UI.Components.PopoverAppearance | parameter | No | PopoverAppearance.Default |
| TooltipContent | Microsoft.AspNetCore.Components.RenderFragment | render-fragment | No | Not explicitly initialized in source |
| TooltipPlacement | Bluent.UI.Components.Placement | parameter | No | Placement.Top |
| AdditionalAttributes | System.Collections.Generic.Dictionary`2<String,Object> | parameter | No | Not explicitly initialized in source |
| Class | String | parameter | No | Not explicitly initialized in source |
| Style | String | parameter | No | Not explicitly initialized in source |
### Cascading parameters (not consumer-settable)

None recorded in the compiled contract.
### Declared public CLR methods

These are public CLR declarations, not automatically supported consumer operations. Call only methods documented as consumer-callable.

- GetClasses():System.Collections.Generic.IEnumerable`1<String> | generic=0


### Enum members

#### Bluent.UI.Components.PopoverAppearance

Default, Brand, Inverted

#### Bluent.UI.Components.Placement

Top, Bottom, Left, Right, TopStart, TopEnd, RightStart, RightEnd, BottomStart, BottomEnd, LeftStart, LeftEnd

### Defaults and content slots

Defaults shown in the API tables are source declaration initializers. When no initializer is shown, the default is not inferred. RenderFragment parameters are Razor content slots; cascading parameters are supplied by the owning parent and are not consumer-settable.

# Curated consumer guidance

## Purpose and Fluent 2 model

A Tag represents a value a person selected, such as a recipient, filter or category. It is not a generic status badge.

Fluent 2 distinguishes:
- **Tag:** informational selected value, optionally dismissible. When dismissible, hover/focus apply to the whole Tag.
- **InteractionTag:** adds a primary action to the selected value; optional dismissal remains the secondary action.

Bluent preserves its existing OnClick API. With OnClick and Dismissable together, the component follows the InteractionTag split-action model. OnClick by itself remains a compatible primary-action extension; Dismissable by itself uses one native dismiss button over the entire Tag.

Reference: Fluent 2 Tag guidance.
## Native semantics and action matrix

| OnClick | Dismissable | Rendered semantics | Focus order |
|---|---:|---|---|
| no | false | Static informational div with text | No tab stop by default |
| yes | false | One native button for the primary action | One native focus stop |
| no | true | One native button for the entire dismissible Tag; visible dismiss glyph is decorative | One native focus stop |
| yes | true | Root div containing two sibling native buttons: primary and dismiss | Primary then dismiss |

The two buttons in an InteractionTag are never nested. Native buttons provide Enter/Space activation. No custom keyboard event layer is added.

### Dismissal naming and callback ownership

- The dismissal button's accessible name and title default to a localized Dismiss {Title} string.
- English and Persian (fa-IR) resources are included.
- DismissButtonAriaLabel wins when non-blank.
- The dismiss glyph and optional leading icon are aria-hidden.
- OnDismiss is a request/callback only. The parent owns the selected-value collection and decides whether to remove the Tag.
- When a native disabled attribute is passed, the available action button(s) are natively disabled and their callbacks are not invoked.

### Tooltip focus

A static or split-action root receives tabindex="0" when Tooltip/TooltipContent is configured, unless the caller supplies a tabindex. A single-action native Tag is already focusable and does not receive an extra root tab stop. The shared Bluent tooltip host must be present in the consumer application.
## Visual and layout contract

- One Medium density, 32px baseline; no public Size, Color, Appearance, Shape, selected/toggled, or pressed-state parameter is introduced.
- The optional leading icon is 16px and does not replace the visible text.
- The dismiss action has a 32px target segment; in a dismissible Tag it is a visual cue inside the single native button.
- Content wraps; it is not truncated. Intrinsic width is constrained by its container.
- Styles use the existing theme variables and CSS logical properties for inline padding/borders.
- Hover and pressed feedback apply only to actual action controls. :focus-visible uses the existing Bluent focus bridge rather than introducing a new global token.
- Dark theme, browser forced-colors and prefers-reduced-motion fallbacks are defined locally. These CSS accommodations are not native OS contrast or assistive-technology certification.
