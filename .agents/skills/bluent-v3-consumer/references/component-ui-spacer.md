# Spacer — Bluent 3.0.0 consumer reference

> Contract baseline: v3.0.0 (1886403f11e4c547d9b394b0d269e743c15f3dd5).
> API tables are generated from the compiled public-contract snapshot.

## Spacer

- Package: Bluent.UI
- Namespace: Bluent.UI.Components
- CLR type: Bluent.UI.Components.Spacer
- Family: Spacer
- Demo route: /components/spacers
- Consumer role: standalone-component
- Composition: No parent component is declared by the audited consumer contract.

### Direct parameters

None recorded in the compiled contract.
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

## Purpose and Fluent mapping

Spacer is a minimal flex-layout primitive. It consumes remaining free space on the main axis of a flex parent. This is layout infrastructure rather than a user-facing Fluent control: the Fluent 2 mapping is the native flex-grow pattern, not a separate visual component. There is deliberately no color, density, size, focus, keyboard, or interactive state matrix. Parent layout controls direction, alignment, wrapping, gap, and available dimensions.
## Public contract

| Surface | Contract |
| --- | --- |
| Component parameters | None specific to Spacer |
| Events / binding | None |
| Child content | None; root is empty |
| Root element | `div` |
| Component class | `flex-fill` (`flex: 1 1 auto`) |
| Inherited attributes | Common Bluent base attributes and unmatched HTML attributes |
| JavaScript / lifecycle | None |
| Focus / keyboard | No focus stop or keyboard behavior |
## Usage

```razor
@using Bluent.UI.Components

<Stack Orientation="Orientation.Horizontal">
    <span>Page title</span>
    <Spacer />
    <Button Text="Save" Appearance="ButtonAppearance.Primary" />
</Stack>
```

Spacer follows the parent Stack's main axis. Use `Stack.Orientation` for vertical distribution; do not expect an orientation parameter on Spacer. It only consumes free space when the parent establishes a flex formatting context and has available space.
