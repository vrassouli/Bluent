# Link — Bluent 3.0.0 consumer reference

> Contract baseline: v3.0.0 (1886403f11e4c547d9b394b0d269e743c15f3dd5).
> API tables are generated from the compiled public-contract snapshot.

## Link

- Package: Bluent.UI
- Namespace: Bluent.UI.Components
- CLR type: Bluent.UI.Components.Link
- Family: Link
- Demo route: /components/links
- Consumer role: standalone-component
- Composition: No parent component is declared by the audited consumer contract.

### Direct parameters

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| Appearance | Bluent.UI.Components.LinkAppearance | parameter | No | LinkAppearance.Default |
| Href | String | parameter | No | Not explicitly initialized in source |
| OnClick | Microsoft.AspNetCore.Components.EventCallback | event-callback | No | Not explicitly initialized in source |
| Text | String | parameter | Yes | default! |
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

### Referenced public types

Use only the exact enum members listed in the Enum members section and the enum catalog; do not infer missing members.

- Bluent.UI.Components.LinkAppearance


### Enum members

#### Bluent.UI.Components.LinkAppearance

Default, Subtle

#### Bluent.UI.Components.PopoverAppearance

Default, Brand, Inverted

#### Bluent.UI.Components.Placement

Top, Bottom, Left, Right, TopStart, TopEnd, RightStart, RightEnd, BottomStart, BottomEnd, LeftStart, LeftEnd

### Defaults and content slots

Defaults shown in the API tables are source declaration initializers. When no initializer is shown, the default is not inferred. RenderFragment parameters are Razor content slots; cascading parameters are supplied by the owning parent and are not consumer-settable.

# Curated consumer guidance

## Basic usage

~~~razor
@using Bluent.UI.Components

<Link Text="Read documentation" Href="/docs" />
<Link Text="More information" Href="/details" Appearance="LinkAppearance.Subtle" />
<Link Text="Refresh" OnClick="RefreshAsync" />
<Link Text="Archived destination" Href="/archive" disabled />
<Link Text="Unavailable action" disabled />
~~~

Use Button for new action-only UI. Link's no-Href action fallback is retained for compatibility.
## Navigation and action semantics

- A non-blank Href renders a native anchor with href and preserves browser navigation.
- A null, empty or whitespace-only Href renders button type=button. One normalized destination decision controls both tag selection and output attributes.
- Enabled navigation retains its native href. If OnClick is supplied, Blazor invokes it without cancelling navigation.
- An enabled no-Href action invokes OnClick when activated.
- Disabled navigation keeps the anchor element but removes href; it emits role=link, aria-disabled=true and tabindex=0. Text supplies the accessible name. Pointer, Enter and Space activation do not navigate or invoke OnClick.
- Disabled no-Href action uses a native button type=button disabled and does not invoke OnClick.

Disabled detection is case-insensitive. Boolean false does not disable; a present non-null value other than boolean false is treated as disabled, consistent with HTML boolean-attribute presence.
## Appearance and focus

- Default has a persistent underline at rest.
- Subtle is plain at rest and underlined on hover and keyboard focus.
- Both appearances provide a visible focus-visible ring: a 2px brand outline with a 1px contrast gap.
- Under forced-colors: active, focus uses OS Highlight and disabled text uses GrayText.
- Direction and inline wrapping inherit from the host; no Link-specific size/density parameter is added.
