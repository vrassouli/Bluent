# Dialog — Bluent 3.0.0 consumer reference

> Contract baseline: v3.0.0 (1886403f11e4c547d9b394b0d269e743c15f3dd5).
> API tables are generated from the compiled public-contract snapshot.

## Dialog

- Package: Bluent.UI
- Namespace: Bluent.UI.Components
- CLR type: Bluent.UI.Components.Dialog
- Family: Dialog
- Demo route: /components/dialogs
- Consumer role: standalone-component
- Composition: No parent component is declared by the audited consumer contract.

### Direct parameters

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| AccessibleDescription | String | parameter | No | Not explicitly initialized in source |
| AccessibleName | String | parameter | No | Not explicitly initialized in source |
| ChildContent | Microsoft.AspNetCore.Components.RenderFragment | render-fragment | No | default! |
| CloseButtonLabel | String | parameter | No | Not explicitly initialized in source |
| EnableModalKeyboard | Boolean | parameter | No | Not explicitly initialized in source |
| InitialFocusTargetId | String | parameter | No | Not explicitly initialized in source |
| IsModal | Boolean | parameter | No | Not explicitly initialized in source |
| OnClose | Microsoft.AspNetCore.Components.EventCallback`1<Object> | event-callback | No | Not explicitly initialized in source |
| Size | Bluent.UI.Components.DialogSize | parameter | No | DialogSize.Medium |
| UseStandardTitleHeading | Boolean | parameter | No | Not explicitly initialized in source |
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

- Close(Object):Void | generic=0
- DismissOnEscape():Void | generic=0
- DisposeAsync():System.Threading.Tasks.ValueTask | generic=0
- GetClasses():System.Collections.Generic.IEnumerable`1<String> | generic=0

### Referenced public types

Use only the exact enum members listed in the Enum members section and the enum catalog; do not infer missing members.

- Bluent.UI.Components.DialogSize


### Enum members

#### Bluent.UI.Components.DialogSize

Small, Medium, Large, FullWidth

#### Bluent.UI.Components.PopoverAppearance

Default, Brand, Inverted

#### Bluent.UI.Components.Placement

Top, Bottom, Left, Right, TopStart, TopEnd, RightStart, RightEnd, BottomStart, BottomEnd, LeftStart, LeftEnd

### Defaults and content slots

Defaults shown in the API tables are source declaration initializers. When no initializer is shown, the default is not inferred. RenderFragment parameters are Razor content slots; cascading parameters are supplied by the owning parent and are not consumer-settable.

# Curated consumer guidance

## Fluent 2 mapping and deliberate Bluent scope

Dialog is a focused surface presented above the application context, not a general-purpose page container. The v3 direction uses Fluent 2 surface/elevation, typography and spacing tokens already present in the host theme; the backdrop remains the separate Overlay sibling owned by `DialogContainer`. Header, scrollable content and action footer are distinct regions. Header and action row stay available while long content scrolls. Action order follows the inline end, with the primary action visually explicit. The surface is viewport-clamped rather than allowed to escape a short or narrow screen.
## Usage

### Typed content with the standard title and close button

```razor
@using Bluent.UI.Components
@using Bluent.UI.Services.Abstractions

@inject IDialogService DialogService

<Button Text="Review" OnClick="OpenReview" />

@code {
    private async Task OpenReview()
    {
        var result = await DialogService.ShowAsync<ReviewDialogContent>(
            "Review details",
            parameters: null,
            builder: config => config.SetSize(DialogSize.Medium));

        // result is null when the user dismisses without a result action.
    }
}
```

### Caller-owned RenderFragment

```csharp
RenderFragment content = builder =>
{
    builder.OpenElement(0, "p");
    builder.AddContent(1, "Caller-owned dialog content.");
    builder.CloseElement();
};

var result = await DialogService.ShowAsync(content);
```

```razor
<Button id="review-launcher" Text="Open review" OnClick="OpenNamedReview" />

@code {
    private Task OpenNamedReview() => DialogService.ShowAsync<ReviewDialogContent>(
        "Review details",
        null,
        config => config
            .SetAccessibleDialog("Review details", "Close review details")
            .SetAccessibleDescription("Review the information, then continue or close this dialog.")
            .SetModalKeyboardNavigation()
            .SetInitialFocusTargetId("review-first-field")
            .SetReturnFocusTargetId("review-launcher"));
}
```

### Message box

```csharp
var result = await DialogService.ShowMessageBoxAsync(
    "Delete project?",
    "This action cannot be undone.",
    MessageBoxButton.Yes | MessageBoxButton.Cancel,
    MessageBoxButton.Yes);
```

`MessageBoxDefaultContent` currently renders its message as `MarkupString`. Pass only trusted, application-authored markup. Do not pass untrusted user input, database text or externally supplied HTML as the message without an explicit safe encoding/sanitization boundary. This v3 record does not change the existing message representation.
## Composition, layout and interaction

- `DialogContainer` owns the stack. It renders a separate `dialog-wrapper` for each context and, for modal contexts, an Overlay sibling behind that Dialog. A non-modal dialog has no Overlay; the underlying page remains available.
- Nested dialogs are independent stack entries. Closing a child returns to its parent context; closing the final dialog can restore focus to the explicit launcher.
- `Small` is 300px; `Medium` is the 600px default; `Large` is 900px; `FullWidth` stretches within the fixed viewport insets. These are maximum design widths, not promises to overflow a narrow viewport.
- The surface is inset from viewport edges and constrained by viewport height. Header and action footer are non-scrolling flex regions; the body is the vertical scroll region and uses contained overscroll. Actions can wrap when available inline width is insufficient.
- At widths up to 480px, internal padding tightens while the surface retains safe viewport gutters. The host's `dir="rtl"` is inherited; actions use flex-end/inline-end intent rather than forcing an LTR order.
- Standard and reduced-motion CSS use the existing Fluent token animation duration; the reduced-motion rule makes the animation imperceptibly short while retaining the existing animation-end lifecycle hook. Dialog exit completion is idempotent; nested content animation-end events are stopped at the inner event boundary.
