# Tile Layout — Bluent 3.0.0 consumer reference

> Contract baseline: v3.0.0 (1886403f11e4c547d9b394b0d269e743c15f3dd5).
> API tables are generated from the compiled public-contract snapshot.

## TileLayout

- Package: Bluent.UI
- Namespace: Bluent.UI.Components
- CLR type: Bluent.UI.Components.TileLayout
- Family: TileLayout
- Demo route: /components/tile-layouts
- Consumer role: standalone-component
- Composition: No parent component is declared by the audited consumer contract.

### Direct parameters

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| CellGap | String | parameter | No | "1rem" |
| CellMinWidth | String | parameter | No | "300px" |
| ChildContent | Microsoft.AspNetCore.Components.RenderFragment | render-fragment | No | Not explicitly initialized in source |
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

## Purpose and composition

`TileLayout` is a CSS Grid layout primitive for responsive content tiles. It arranges the supplied `ChildContent` into as many columns as fit the available inline size, using the configured preferred minimum track width and gap. It does not own the data or behavior of those children.

```razor
@using Bluent.UI.Components

<TileLayout CellMinWidth="240px" CellGap="var(--spacingHorizontalM)">
    <article>
        <h2>Overview</h2>
        <p>Consumer-owned content.</p>
        <Button Text="Open" />
    </article>
    <article>
        <h2>Activity</h2>
        <p>Another independently meaningful tile.</p>
    </article>
</TileLayout>
```
## Layout behavior

The wrapper remains a generic `div` with class `bui-tile-layout`. Its relevant style contract is:

- `--tile-cell-width` receives `CellMinWidth`.
- `--tile-cell-gap` receives `CellGap`.
- CSS Grid uses `repeat(auto-fill, minmax(min(100%, var(--tile-cell-width)), 1fr))`.
- The root uses `box-sizing: border-box`, `min-inline-size: 0` and `max-inline-size: 100%`.

The inner `min(100%, ...)` constraint lets the first track shrink to the available inline size when a parent is narrower than the requested cell minimum. In normal containers the configured minimum still determines wrapping. The CSS uses logical inline sizing and does not prescribe physical left/right behavior.
## Ownership and accessibility

`TileLayout` adds no `role="grid"`, `role="list"`, `role="listbox"`, generated name, tab stop, active-descendant state or arrow-key model. It does not intercept pointer or keyboard events. Native controls and links inside children remain in normal DOM/tab order and retain their own accessible names and interaction semantics. Consumers should use semantic child markup appropriate to the content.

Loading, empty and error UI, live-region announcements, data fetching, selection, actions and application state are consumer-owned child content. RTL comes from the surrounding `dir` context or an explicit caller attribute; no second RTL state model is added by the component.

There is no JavaScript interop, event subscription, disposal work or interactive render-mode requirement. Static rendering remains valid because the component is a static layout wrapper.
