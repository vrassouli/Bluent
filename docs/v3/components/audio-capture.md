# AudioCapture (v3)

> **Integrated into the unreleased `bluent-v3` branch.** PR [#649](https://github.com/vrassouli/Bluent/pull/649) merged on 2026-12-14. This v3 reference describes integrated source, not a released NuGet package. For released 2.x consumers, the existing [AudioCapture reference](../../components/audio-capture.md) remains authoritative.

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

## Public API

The v3 implementation preserves the existing eight direct component parameters. No new public parameter, event, enum, service or method is introduced.

| Parameter | Type | Default / behavior |
|---|---|---|
| `Text` | `string?` | Optional Button text. |
| `Icon` | `IconDefinition` | `FluentIcons.Mic`. |
| `Format` | `string` | `audio/mp3`; preferred MediaRecorder MIME type, not a guarantee of encoder support. |
| `Appearance` | `ButtonAppearance` | `ButtonAppearance.Default`; passed to the shared Button. |
| `CaptureStarted` | `EventCallback` | Invoked after the recorder successfully starts. |
| `CaptureEnded` | `EventCallback<byte[]>` | Receives captured bytes after the recorder stop/data-finalization sequence. |
| `NotSupported` | `EventCallback` | Invoked when required browser recording APIs or a usable recorder are unavailable. |
| `NotAvailable` | `EventCallback` | Invoked when permission, device access, security context or runtime recording fails. |

The component inherits common root attributes and Tooltip configuration/lifecycle from `BluentUiComponentBase`: `Id`, `Class`, `Style`, `AdditionalAttributes`, `Tooltip`, `TooltipContent`, `TooltipPlacement`, `TooltipAppearance` and `DisplayTooltipArrow`.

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

## Non-goals

Waveform rendering, speech transcription, recording upload/persistence, multi-track capture, duration limits, device selection and custom playback controls are not part of #485. Applications own any storage, transport, retention and consent workflow built around `CaptureEnded`.

## Source and evidence

- Razor component: `src/Bluent.UI/Components/AudioCaptureComponent/`
- Interop: `src/Bluent.UI/Interops/AudioCaptureInterop.cs`, `AudioCaptureEventHandler.cs`
- Browser implementation: `src/Bluent.UI.Scripts/src/AudioCapture/`
- Styles: `src/Bluent.UI/Styles/Components/_audio-capture.scss`
- Showcase: `/components/audio-captures`
- Focused tests: `tests/RegexSampleGeneratorTest/AudioCaptureRenderSemanticsTests.cs`
- Media lifecycle probe: `scripts/quality/probe_v3_audiocapture_media.cjs`
- Design/API decisions: [AudioCapture design and API contract](../design/AUDIOCAPTURE-DESIGN-AND-API-CONTRACT.md)
- Retained evidence: [Issue #485 evidence log](../quality/evidence/issue-485/README.md)

This is unreleased v3 work. It does not change the existing 2.x reference, packages, release or deployment.
