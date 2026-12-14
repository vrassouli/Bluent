# AudioCapture — public API and asset inventory (#485)

## Public component surface

| Member | Source | Disposition |
|---|---|---|
| `Text` | `AudioCapture.razor.cs` | Existing optional Button text; preserve |
| `Icon` | `AudioCapture.razor.cs` | Existing default microphone icon; preserve |
| `Format` | `AudioCapture.razor.cs` | Existing string; now used as preferred MediaRecorder MIME |
| `Appearance` | `AudioCapture.razor.cs` | Existing shared Button appearance; preserve |
| `CaptureStarted` | `AudioCapture.razor.cs` | Existing event callback; preserve |
| `CaptureEnded` | `AudioCapture.razor.cs` | Existing byte[] callback; preserve |
| `NotSupported` | `AudioCapture.razor.cs` | Existing capability callback; preserve |
| `NotAvailable` | `AudioCapture.razor.cs` | Existing failure callback; preserve |

No additional public component parameter or event is introduced.

## Inherited surface

- `BluentUiComponentBase`: Tooltip, TooltipContent, TooltipPlacement, TooltipAppearance, DisplayTooltipArrow and shared Tooltip registration/disposal.
- Common component base: Id, Class, Style and AdditionalAttributes forwarding.

## Internal assets

| Asset | Responsibility |
|---|---|
| `AudioCapture.razor` / `.razor.cs` | shared Button composition, status announcement, callbacks, .NET lifecycle |
| `AudioCaptureInterop.cs` | lazy module, JS instance, safe disposal, start/stop |
| `AudioCaptureEventHandler.cs` | internal JSInvokable callback proxy; keeps error bridge off public API |
| `IAudioCaptureEventHandler.cs` | internal callback contract |
| `AudioCapture.ts` | Blazor callback, native audio element and object URL ownership |
| `MediaCapture.ts` | capability, microphone permission, MIME negotiation, MediaRecorder, stream/chunk lifecycle |
| `AudioCaptureResources.resx` / `.fa-IR.resx` | English and Persian statuses/errors |
| `_audio-capture.scss` | logical responsive player and status layout |
| `/components/audio-captures` | preferred MIME and default-format demo cases |
| `AudioCaptureRenderSemanticsTests.cs` | public API, render, CSS and internal source guards |
| `probe_v3_audiocapture_media.cjs` | fake MediaRecorder MIME/error/disposal lifecycle contract |

## External browser capabilities

`navigator.mediaDevices.getUserMedia`, `MediaRecorder`, `MediaRecorder.isTypeSupported`, `MediaStreamTrack.stop`, Blob/Blob.arrayBuffer, HTMLAudioElement, `URL.createObjectURL` and `URL.revokeObjectURL`. Browser/OS MIME support is not uniform; use the actual output MIME type rather than assuming the requested value.

## Explicit exclusions

No new global token, npm dependency, NuGet dependency, public service, device enumeration, audio waveform, speech recognition, transcription, upload/storage, recording time limit, multi-track recording or custom player is added.
