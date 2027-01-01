# Toast — Bluent 3.0.0 consumer reference

> Contract baseline: v3.0.0 (1886403f11e4c547d9b394b0d269e743c15f3dd5).
> API tables are generated from the compiled public-contract snapshot.

## Toast

- Package: Bluent.UI
- Namespace: Bluent.UI.Components
- CLR type: Bluent.UI.Components.Toast
- Family: Toast
- Demo route: /components/toasts
- Consumer role: standalone-component
- Composition: No parent component is declared by the audited consumer contract.

### Direct parameters

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| ChildContent | Microsoft.AspNetCore.Components.RenderFragment | render-fragment | No | default! |
| Duration | System.Nullable`1<Int32> | parameter | No | 2500 |
| OnClose | Microsoft.AspNetCore.Components.EventCallback`1<Object> | event-callback | No | Not explicitly initialized in source |
| Placement | Bluent.UI.Components.ToastPlacement | parameter | No | ToastPlacement.BottomEnd |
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
- DisposeAsync():System.Threading.Tasks.ValueTask | generic=0
- GetClasses():System.Collections.Generic.IEnumerable`1<String> | generic=0

### Referenced public types

Use only the exact enum members listed in the Enum members section and the enum catalog; do not infer missing members.

- Bluent.UI.Components.ToastPlacement


### Enum members

#### Bluent.UI.Components.ToastPlacement

TopStart, TopCenter, TopEnd, BottomStart, BottomCenter, BottomEnd

#### Bluent.UI.Components.PopoverAppearance

Default, Brand, Inverted

#### Bluent.UI.Components.Placement

Top, Bottom, Left, Right, TopStart, TopEnd, RightStart, RightEnd, BottomStart, BottomEnd, LeftStart, LeftEnd

### Defaults and content slots

Defaults shown in the API tables are source declaration initializers. When no initializer is shown, the default is not inferred. RenderFragment parameters are Razor content slots; cascading parameters are supplied by the owning parent and are not consumer-settable.

# Curated consumer guidance

## Setup and service use

Register Bluent services and render one shared container in the active interactive layout:

```csharp
builder.Services.AddBluentUI();
```

```razor
@using Bluent.UI.Components
@using Bluent.UI.Services.Abstractions

<Containers />
```

`IToastService` is the normal consumer entry point. The string overload builds the standard title/message content:

```razor
@inject IToastService ToastService

<Button Text="Save" OnClick="Save" />

@code {
    private async Task Save()
    {
        // Persist the changes first.
        await ToastService.ShowAsync("Changes saved", config => config
            .SetMessage("Your updates are available.")
            .SetIntend(ToastIntend.Success)
            .SetDismissTitle("Dismiss")
            .SetDuration(6000)
            .SetPlace(ToastPlacement.BottomEnd));
    }
}
```

The returned `Task<dynamic?>` completes when the toast closes, times out, is evicted by the stack limit, or its container is disposed. Standard success/error feedback does not require awaiting the result; await only when the close result is part of the workflow.
## Public service API

The three source-declared overloads are:

```csharp
Task<dynamic?> ShowAsync(RenderFragment content, ToastConfiguration? config = null);
Task<dynamic?> ShowAsync(string title, Action<ToastConfigurator>? config = null);
Task<dynamic?> ShowAsync<TContent>(
    ToastConfiguration? config = null,
    IEnumerable<KeyValuePair<string, object?>>? parameters = null)
    where TContent : ComponentBase;
```

Use the string/configurator overload for the standard content; use `RenderFragment` or `TContent` for application-owned custom content. The shared `Containers` component is required for service-created toasts. Without an active subscriber, `ShowAsync` now completes immediately with `null` rather than returning a task that can never finish.

### `ToastConfigurator`

| Method | Effect |
| --- | --- |
| `SetMessage(string?)` | Sets the standard message below the title. |
| `SetIntend(ToastIntend)` | Selects the standard icon and announcement urgency. |
| `SetDismissTitle(string?)` | Adds a dismiss action with the supplied accessible name; `null`/empty omits it. |
| `SetDuration(int?)` | Sets the automatic-dismiss delay in milliseconds; `null` disables it. |
| `SetPlace(ToastPlacement)` | Selects one of the six stack placements. |

The spelling `SetPlace` and type name `ToastIntend` are the current source API; do not substitute `SetPlacement` or `ToastIntent`.

### `ToastConfiguration`

The public configuration surface contains `Duration` and `Placement`. Its constructor is `ToastConfiguration(int? duration = 2500, ToastPlacement placement = ToastPlacement.BottomEnd)`. A `null` duration disables automatic dismissal. `ToastIntend` is deliberately not exposed as a public configuration property: the standard string overload carries the configurator's intent internally; custom-component and `RenderFragment` overloads use `ToastIntend.None` / polite status by default unless their own content or existing root attributes provide additional semantics.
## Supported intent and placement values

`ToastIntend` has exactly five values: `None`, `Success`, `Info`, `Warning`, `Error`. It is used by `ToastConfigurator.SetIntend`; it is not a new public `Toast` component parameter or `ToastConfiguration` property.

`ToastPlacement` has exactly six values: `TopStart`, `TopCenter`, `TopEnd`, `BottomStart`, `BottomCenter`, `BottomEnd`. Start/end are logical inline positions and mirror in RTL. Center remains horizontally centered.
## Announcement, keyboard and lifecycle behavior

The shared container pre-renders **24 stable polite live-region slots**: four slots for each of the six placements. The slot associated with a Toast is retained until that Toast closes or is evicted. This keeps the live-region node present before its text changes and prevents surviving Toasts from moving to another live region when a neighboring Toast closes.

| Intent | Where its announcement is exposed | Root semantics |
| --- | --- | --- |
| `None` | Inside its pre-mounted slot status region | `role=presentation`; no root `aria-live` / `aria-atomic` |
| `Info` | Inside its pre-mounted slot status region | `role=presentation`; no root `aria-live` / `aria-atomic` |
| `Success` | As a sibling of the slot status region | `role=alert`, `aria-live=assertive`, `aria-atomic=true` |
| `Warning` | As a sibling of the slot status region | `role=alert`, `aria-live=assertive`, `aria-atomic=true` |
| `Error` | As a sibling of the slot status region | `role=alert`, `aria-live=assertive`, `aria-atomic=true` |

Each slot status region is `role=status`, `aria-live=polite`, `aria-atomic=true`. Urgent Toasts are rendered beside (not inside) that region, so their text is not observed by both a polite parent and an assertive child. This is important: each message must be announced once, at the intended urgency. A standalone `Toast` rendered outside `ToastContainer` retains its default root `status` / `polite` / `atomic=true` behavior. Existing callers can still override root attributes through the inherited `AdditionalAttributes` dictionary.

The default dismiss action is a keyboard-operable Bluent `Link` rendered as a button when no `Href` is supplied; its text is the caller-provided `DismissTitle`. It does not trap focus, move focus, or create modal behavior. Custom content owns the semantics and accessible names of its own interactive controls; avoid adding redundant nested live regions without a deliberate reason.

Automatic dismissal is paused while the pointer is over the surface or keyboard focus is inside it. When both conditions are clear, the full configured timeout starts again; the previous elapsed portion is not preserved. A close request stops the timer and enters the hide animation. The close callback is idempotent even though the surface can run both fade and slide animations. Disposal always releases the timer.

The shared container marshals service notifications onto the Blazor renderer dispatcher. It bounds each placement to four visible toasts; when a fifth is added, the oldest in that same placement is removed and its pending service task completes with `null`. Different placements have independent limits. Closing a Toast releases its slot and completes its pending task once. Disposing the container completes any remaining tasks with `null`.
## Layout, theme and responsive behavior

- Toast stacks are fixed to the chosen viewport edge and use a `16px` inter-item gap.
- A toast surface is capped at `380px` and fits within narrow viewports with `16px` stack padding on each side.
- The surface uses the active neutral background/foreground, transparent stroke, medium radius and shadow tokens. Intent changes the icon and announcement urgency, not the whole card background.
- RTL uses logical inline insets and mirrors start/end entry/exit motion.
- `prefers-reduced-motion: reduce` shortens the transition while retaining an animation completion event.
- `forced-colors: active` removes the decorative shadow and uses `Canvas` / `CanvasText` with a visible system-color border.
- There is no public density or size matrix; width is responsive and content-driven.
## Fluent 2 mapping and deliberate differences

The visual direction follows Fluent 2's compact neutral notification surface, semantic intent icon, fixed placement, stack spacing and brief non-blocking role. Upstream usage guidance recommends roughly **7 seconds** for passive notifications and a maximum of **four** visible notifications per toaster; this implementation uses a four-item cap and `16px` gap. See Fluent 2 Toast usage.

Bluent does not add a dedicated toast action slot, progress intent, size/density API or a new service callback. Use page content, a MessageBar or a Dialog for critical/persistent information or an action that requires sustained attention.
