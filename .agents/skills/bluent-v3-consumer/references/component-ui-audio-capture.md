# Audio Capture — Bluent 3.0.0 consumer reference

> Contract baseline: v3.0.0 (1886403f11e4c547d9b394b0d269e743c15f3dd5).
> API tables are generated from the compiled public-contract snapshot.

## AudioCapture

- Package: Bluent.UI
- Namespace: Bluent.UI.Components
- CLR type: Bluent.UI.Components.AudioCapture
- Family: AudioCapture
- Demo route: /components/audio-captures
- Consumer role: standalone-component
- Composition: No parent component is declared by the audited consumer contract.

### Direct parameters

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| Appearance | Bluent.UI.Components.ButtonAppearance | parameter | No | ButtonAppearance.Default |
| CaptureEnded | Microsoft.AspNetCore.Components.EventCallback`1<Byte[]> | event-callback | No | Not explicitly initialized in source |
| CaptureStarted | Microsoft.AspNetCore.Components.EventCallback | event-callback | No | Not explicitly initialized in source |
| Format | String | parameter | No | "audio/mp3" |
| Icon | Bluent.UI.Icons.IconDefinition | parameter | No | FluentIcons.Mic |
| NotAvailable | Microsoft.AspNetCore.Components.EventCallback | event-callback | No | Not explicitly initialized in source |
| NotSupported | Microsoft.AspNetCore.Components.EventCallback | event-callback | No | Not explicitly initialized in source |
| Text | String | parameter | No | Not explicitly initialized in source |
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
- OnAudioCaptured(Byte[]):Void | generic=0

### Referenced public types

Use only the exact enum members listed in the Enum members section and the enum catalog; do not infer missing members.

- Bluent.UI.Components.ButtonAppearance
- Bluent.UI.Icons.IconDefinition


### Enum members

#### Bluent.UI.Components.ButtonAppearance

Default, Primary, Danger, Outline, Subtle, Transparent

#### Bluent.UI.Components.PopoverAppearance

Default, Brand, Inverted

#### Bluent.UI.Components.Placement

Top, Bottom, Left, Right, TopStart, TopEnd, RightStart, RightEnd, BottomStart, BottomEnd, LeftStart, LeftEnd

### Defaults and content slots

Defaults shown in the API tables are source declaration initializers. When no initializer is shown, the default is not inferred. RenderFragment parameters are Razor content slots; cascading parameters are supplied by the owning parent and are not consumer-settable.

# Curated consumer guidance

## Purpose

`AudioCapture` requests microphone access after the component becomes interactive, records through the browser `MediaRecorder` API, returns captured bytes to the consumer, and exposes browser-native audio playback controls. It does not upload or persist recordings.

The browser requires a secure context (HTTPS, or localhost for development) and user permission. Static server rendering does not request microphone access; capture begins only after interactive rendering and a user activation.
## Basic use

```razor
@using Bluent.UI.Components

<AudioCapture Text="Record audio"
              Format="audio/ogg; codecs=opus"
              Appearance="ButtonAppearance.Primary"
              CaptureStarted="OnCaptureStarted"
              CaptureEnded="OnCaptureEnded"
              NotSupported="OnNotSupported"
              NotAvailable="OnNotAvailable" />

@code {
    private byte[]? _recording;
    private Task OnCaptureStarted() => Task.CompletedTask;
    private Task OnCaptureEnded(byte[] bytes) { _recording = bytes; return Task.CompletedTask; }
    private Task OnNotSupported() => Task.CompletedTask;
    private Task OnNotAvailable() => Task.CompletedTask;
}
```
## Recording and MIME behavior

`Format` is treated as a preferred MIME type. When `MediaRecorder.isTypeSupported(Format)` returns true, the preference is supplied as the recorder `mimeType` option. Unsupported preferences fall back to the browser's default encoder. If recorder construction rejects the preferred option, the component retries once without it. The resulting Blob uses the recorder's actual `mimeType` (or emitted chunk MIME type); it is never labelled with an unverified requested format.

The available encoders vary by browser and operating system. The component uses the recorder's actual Blob MIME type for its native playback element. The existing public `CaptureEnded` callback returns only `byte[]`; it does not expose MIME metadata. A non-empty byte array is not guaranteed for every device/browser attempt.
## State, semantics and interaction

- The primary action remains the shared native Bluent `Button`, with its existing toggle state exposed through `aria-pressed` while recording.
- A component-owned `role="status"` / `aria-live="polite"` region reports recording start, finalization, completion and failures without relying on color alone.
- Playback uses native `<audio controls>` so play/pause, seek, volume and platform-specific affordances remain browser-owned.
- Tab, Enter and Space follow native Button behavior. Playback controls use the browser's native keyboard model. AudioCapture adds no focus trap, roving tabindex or custom keyboard dispatcher.
- Layout uses logical sizing and available inline width; playback controls are constrained to the containing block. The host `dir` controls direction.
- English and Persian (`fa-IR`) status and failure messages are provided.
## Failure behavior

Browser/media failures are classified internally before being mapped to the existing callback boundary. Permission denial, missing microphone, device busy/unavailable, insecure context, unsupported recorder construction and generic capture failure all invoke `NotAvailable`, except missing/unsupported APIs or recorder capability, which invoke `NotSupported`. The public callback contract remains unchanged; callers that need detailed diagnostic telemetry should use browser-side diagnostics rather than assume a new public error API exists.
## Lifecycle and resource ownership

The component owns the active `MediaRecorder`, microphone `MediaStream` tracks, .NET callback reference, JS module/instance, playback element and object URL. Tracks are stopped on normal stop, recorder startup failure, recorder error and component disposal. Component disposal asks the JS instance to dispose before releasing interop references. Audio object URLs are revoked when the player is replaced or the component is disposed. In-flight `getUserMedia` completion after disposal releases the late stream instead of retaining an active microphone.
