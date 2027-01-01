# Split Panel — Bluent 3.0.0 consumer reference

> Contract baseline: v3.0.0 (1886403f11e4c547d9b394b0d269e743c15f3dd5).
> API tables are generated from the compiled public-contract snapshot.

## SplitPanelContainer

- Package: Bluent.UI
- Namespace: Bluent.UI.Components
- CLR type: Bluent.UI.Components.SplitPanelContainer
- Family: SplitPanel
- Demo route: /components/split-panels
- Consumer role: standalone-component
- Composition: No parent component is declared by the audited consumer contract.

### Direct parameters

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| Bottom | Microsoft.AspNetCore.Components.RenderFragment | render-fragment | No | Not explicitly initialized in source |
| BottomMaxSize | System.Nullable`1<Int32> | parameter | No | Not explicitly initialized in source |
| BottomMinSize | System.Nullable`1<Int32> | parameter | No | Not explicitly initialized in source |
| BottomResizeMode | Bluent.UI.Components.ResizeMode | parameter | No | ResizeMode.Auto |
| Center | Microsoft.AspNetCore.Components.RenderFragment | render-fragment | No | Not explicitly initialized in source |
| End | Microsoft.AspNetCore.Components.RenderFragment | render-fragment | No | Not explicitly initialized in source |
| EndMaxSize | System.Nullable`1<Int32> | parameter | No | Not explicitly initialized in source |
| EndMinSize | System.Nullable`1<Int32> | parameter | No | Not explicitly initialized in source |
| EndResizeMode | Bluent.UI.Components.ResizeMode | parameter | No | ResizeMode.Auto |
| EndSide | Microsoft.AspNetCore.Components.RenderFragment | render-fragment | No | Not explicitly initialized in source |
| EndSideMaxSize | System.Nullable`1<Int32> | parameter | No | Not explicitly initialized in source |
| EndSideMinSize | System.Nullable`1<Int32> | parameter | No | Not explicitly initialized in source |
| EndSideResizeMode | Bluent.UI.Components.ResizeMode | parameter | No | ResizeMode.Auto |
| Footer | Microsoft.AspNetCore.Components.RenderFragment | render-fragment | No | Not explicitly initialized in source |
| FooterMaxSize | System.Nullable`1<Int32> | parameter | No | Not explicitly initialized in source |
| FooterMinSize | System.Nullable`1<Int32> | parameter | No | Not explicitly initialized in source |
| FooterResizeMode | Bluent.UI.Components.ResizeMode | parameter | No | ResizeMode.Auto |
| Header | Microsoft.AspNetCore.Components.RenderFragment | render-fragment | No | Not explicitly initialized in source |
| HeaderMaxSize | System.Nullable`1<Int32> | parameter | No | Not explicitly initialized in source |
| HeaderMinSize | System.Nullable`1<Int32> | parameter | No | Not explicitly initialized in source |
| HeaderResizeMode | Bluent.UI.Components.ResizeMode | parameter | No | ResizeMode.Auto |
| Start | Microsoft.AspNetCore.Components.RenderFragment | render-fragment | No | Not explicitly initialized in source |
| StartMaxSize | System.Nullable`1<Int32> | parameter | No | Not explicitly initialized in source |
| StartMinSize | System.Nullable`1<Int32> | parameter | No | Not explicitly initialized in source |
| StartResizeMode | Bluent.UI.Components.ResizeMode | parameter | No | ResizeMode.Auto |
| StartSide | Microsoft.AspNetCore.Components.RenderFragment | render-fragment | No | Not explicitly initialized in source |
| StartSideMaxSize | System.Nullable`1<Int32> | parameter | No | Not explicitly initialized in source |
| StartSideMinSize | System.Nullable`1<Int32> | parameter | No | Not explicitly initialized in source |
| StartSideResizeMode | Bluent.UI.Components.ResizeMode | parameter | No | ResizeMode.Auto |
| Top | Microsoft.AspNetCore.Components.RenderFragment | render-fragment | No | Not explicitly initialized in source |
| TopMaxSize | System.Nullable`1<Int32> | parameter | No | Not explicitly initialized in source |
| TopMinSize | System.Nullable`1<Int32> | parameter | No | Not explicitly initialized in source |
| TopResizeMode | Bluent.UI.Components.ResizeMode | parameter | No | ResizeMode.Auto |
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

- DisposeAsync():System.Threading.Tasks.ValueTask | generic=0
- GetClasses():System.Collections.Generic.IEnumerable`1<String> | generic=0
- OnPointerMove(Microsoft.AspNetCore.Components.Web.PointerEventArgs):System.Threading.Tasks.Task | generic=0
- OnPointerUp(Microsoft.AspNetCore.Components.Web.PointerEventArgs):System.Threading.Tasks.Task | generic=0
- SetSize(Bluent.UI.Components.SplitPanelComponent.Internal.SplitArea,Int32):Void | generic=0

### Referenced public types

Use only the exact enum members listed in the Enum members section and the enum catalog; do not infer missing members.

- Bluent.UI.Components.ResizeMode


### Enum members

#### Bluent.UI.Components.ResizeMode

Auto, Fixed, Resizable

#### Bluent.UI.Components.PopoverAppearance

Default, Brand, Inverted

#### Bluent.UI.Components.Placement

Top, Bottom, Left, Right, TopStart, TopEnd, RightStart, RightEnd, BottomStart, BottomEnd, LeftStart, LeftEnd

### Defaults and content slots

Defaults shown in the API tables are source declaration initializers. When no initializer is shown, the default is not inferred. RenderFragment parameters are Razor content slots; cascading parameters are supplied by the owning parent and are not consumer-settable.

# Curated consumer guidance

## Size constraints

Each non-center region supports a nullable `int` minimum and maximum size in CSS pixels:

| Region | Minimum | Maximum |
| --- | --- | --- |
| Header | `HeaderMinSize` | `HeaderMaxSize` |
| Top | `TopMinSize` | `TopMaxSize` |
| Bottom | `BottomMinSize` | `BottomMaxSize` |
| Footer | `FooterMinSize` | `FooterMaxSize` |
| StartSide | `StartSideMinSize` | `StartSideMaxSize` |
| Start | `StartMinSize` | `StartMaxSize` |
| End | `EndMinSize` | `EndMaxSize` |
| EndSide | `EndSideMinSize` | `EndSideMaxSize` |

A `null` bound is open: no explicit limit is applied on that side. An omitted minimum therefore behaves as zero for pointer and keyboard clamping; an omitted maximum has no component-imposed upper bound. Bounds are applied to the correct axis (`width` for inline regions; `height` for block regions) and are shared by drag, keyboard, floating resize, and `SetSize`.

Negative values are invalid. A minimum greater than the corresponding maximum is invalid. The component throws `InvalidOperationException` when it receives an invalid bound configuration. Bounds are validated when parameters are set.

```razor
<SplitPanelContainer StartMinSize="180"
                     StartMaxSize="320"
                     EndMinSize="220"
                     EndMaxSize="400"
                     HeaderMinSize="48"
                     HeaderMaxSize="88">
    <Start>Navigation</Start>
    <Center>Main content</Center>
    <End>Inspector</End>
</SplitPanelContainer>
```

The `Style` parameter (inherited from the Bluent base component) or an enclosing layout must provide a useful available size. SplitPanel does not infer a viewport-height workspace for the consumer.
## Pointer interaction

Interactive render modes register the existing shared DOM pointer-move and pointer-up handlers once per container. A resize gesture records the initial pixel size and pointer position; subsequent movement is clamped to the configured interval. The active `pointerId` owns the drag until pointer-up or pointer-cancel. RTL direction is read from the measured region and applies to logical Start/End deltas.

The measured size is the basis when no explicit programmatic size has been set. A missing `MaxSize` does not freeze a region at its initial size. When a region is floating, pointer resizing updates only its floating dimension and promotes the floating panel in the stacking order.
## Keyboard and accessibility

An enabled, measured splitter is a focusable `role="separator"`. It exposes `aria-orientation`, a localized accessible name, `aria-controls`, and the current pixel value and configured bounds when available. Horizontal splitters describe the block-axis divider; vertical splitters describe the inline-axis divider.

- Horizontal divider: Up / Down resize; Bottom and Footer reverse the block-axis delta.
- Vertical divider: Left / Right resize; logical Start / End reverse with RTL.
- Shift + Arrow uses a 10 px step; Arrow uses a 1 px step.
- Home moves to the effective minimum (zero when not specified).
- End moves to the configured maximum when one exists. Without a maximum, End has no effect.
- Tab and Shift+Tab use normal document order. No focus trap or roving focus is introduced.

The separator's focus-visible ring remains visible in forced-colors mode. Its JS key listener is attached to the separator element and removed when the component is disposed; only splitter navigation keys suppress their browser default action. Tab and activation keys are not suppressed.

The eight accessible resize names and pixel value text ship in English and `fa-IR` resources.
## Content, performance and render modes

SplitPanel does not own a data provider, virtualizer, loading state, empty-state contract or error state. Region content is rendered by Blazor as supplied. Large lists and expensive data views should use the relevant Bluent collection/virtualization component inside a region rather than adding a second data lifecycle to the layout container.
For example, a consumer can place Blazor's `Virtualize` in a scrollable region while SplitPanel continues to own only the region geometry:

```razor
@using Microsoft.AspNetCore.Components.Web.Virtualization

<SplitPanelContainer Style="height: 24rem;" StartMinSize="176" StartMaxSize="280">
    <Start>
        <ActivityFilters />
    </Start>
    <Center>
        <div class="h-100 overflow-auto" style="min-height: 0;">
            <Virtualize Items="_records" Context="record" ItemSize="40" OverscanCount="4">
                <ActivityRow Record="record" />
            </Virtualize>
        </div>
    </Center>
</SplitPanelContainer>
```

The `/components/split-panels` demo includes a 10,000-record activity list in its Center region. Its production-published InteractiveServer probe verifies that only the visible window is rendered and that scrolling replaces it with the final records. This is content composition, not a SplitPanel virtualization API.

Static SSR emits the initial layout and region constraints. Pointer and keyboard interaction require an interactive render mode with JS interop. The component registers and releases its DOM handlers in its lifecycle and tolerates a disconnected InteractiveServer circuit during teardown.
