# AudioCapture — design and API contract (#485)

**Status:** delegated AI engineering review recorded; PR #649 merged into the unreleased `bluent-v3` branch on 2026-12-14. The editable boards remain design proposals, not independent human designer approval or pixel-diff certification.
**Issue:** https://github.com/vrassouli/Bluent/issues/485
**Owned design:** Bluent v3 Design System Penpot file `b64f6665-c9ab-80b5-8008-c4ac99d9d000`, page 96 `1af586cb-2d33-8029-8009-177e493a2966`.

## Design artifact provenance

Three editable boards were created in the owned Penpot file:

| Board | Purpose | Node |
|---|---|---|
| AudioCapture · Anatomy & public contract | Idle/recording control, playback, existing API | `1af586cb-2d33-8029-8009-177e4966a232` |
| AudioCapture · State machine & media lifecycle | Permission, recording, finalization, failures and release | `1af586cb-2d33-8029-8009-177e4c25dc88` |
| AudioCapture · Responsive, RTL & accessibility | Wide/narrow layout, themes, native keyboard and acceptance matrix | `1af586cb-2d33-8029-8009-177e4f0fdfa1` |

The boards are an editable Bluent proposal and the authoritative task design location. Implementation review reconciles source/API behavior with these boards. This delegated review is not an independent human designer signature or pixel-diff certification.

## Source-backed public contract

Direct `[Parameter]` members, verified from the component source, remain exactly:

- `Text : string?`
- `Icon : IconDefinition` (default `FluentIcons.Mic`)
- `Format : string` (default `audio/mp3`)
- `Appearance : ButtonAppearance` (default `ButtonAppearance.Default`)
- `CaptureStarted : EventCallback`
- `CaptureEnded : EventCallback<byte[]>`
- `NotSupported : EventCallback`
- `NotAvailable : EventCallback`

Inherited `BluentUiComponentBase` parameters remain available: `Tooltip`, `TooltipContent`, `TooltipPlacement`, `TooltipAppearance`, `DisplayTooltipArrow`, plus common root identity/class/style/unmatched attributes from the common base. No public error-detail property, device selector, waveform, duration or upload API is added.

## Visual and interaction decisions

1. The capture action reuses the shared Bluent Button; it is not a new microphone control. Its toggle state identifies active recording.
2. The player remains a native HTML audio control to retain browser-native interaction and platform conventions.
3. The component's live status is polite and textual. Errors are not communicated by color alone.
4. The layout uses logical inline constraints; the player does not force horizontal overflow on narrow or RTL hosts.
5. No focus trap or custom keyboard model is added. Native Button and audio controls remain the focus and keyboard owners.
6. English and Persian resource values are supplied through component resources.

## Media state and ownership

`MediaDevices.getUserMedia({audio:true})` is invoked only from the interactive user action. `MediaRecorder` capability is checked separately from microphone permission. `Format` is a preferred MIME type; unsupported formats fall back to the browser default, and the internal playback Blob is labelled with its actual recorder/chunk MIME type. The preserved public `CaptureEnded` callback sends `byte[]` only and does not expose MIME metadata.

The runtime state progression is `Idle → Permission request → Recording → Finalizing → Playback available`.

Permission denial, no device, unavailable/busy device, security context, unsupported recorder construction and recorder runtime errors are distinct internal failure reasons. They map to the existing `NotSupported` / `NotAvailable` callbacks without adding public API.

The component owns the recorder, microphone tracks, chunks, player element and object URL, JS instance/module and .NET callback reference. It releases microphone tracks on stop/error/disposal; releases a stream returned after a disposal race; detaches recorder events; and revokes playback object URLs when replaced or disposed.

## Acceptance matrix

| Area | Required check | Evidence method |
|---|---|---|
| API compatibility | Exact direct parameter names/types and callback payload | Reflection and renderer regression |
| MIME negotiation | Supported preference, unsupported preference and constructor fallback | Deterministic fake MediaRecorder probe; real browser follow-up |
| Permissions/devices | Denied, no device, busy/unavailable and insecure context | Fake runtime and real browser where permissions/devices permit |
| Lifecycle | Stop, recorder error, disposal, getUserMedia/disposal race, track stop | Fake runtime probe and component disposal review |
| Output | Actual MIME, byte delivery, native playback, object URL revocation | Fake probe, callback/render tests and real browser |
| Accessibility | Native button, aria-pressed, polite status text, native audio controls | Renderer + real browser accessibility tree; spoken AT separately if run |
| Responsive/direction | 320px/narrow layout, no horizontal overflow, LTR/RTL | Real Chrome/Edge viewport runs |
| Themes/motion | Light/Dark and forced-colors/reduced-motion review | Real browser styles; native OS contrast must be identified separately |
| Documentation/demo | Full source-backed API, runtime limits, demo scenarios, migration and Skill | Contract checks and source review |

## Limits and non-goals

No waveform, transcription, upload/storage, multi-track, recording time limit or device picker is in scope. Browser-emulated forced colors are not native Windows Contrast Themes; DOM/AX inspection is not spoken Narrator/NVDA/VoiceOver acceptance; screenshot inspection is not pixel-diff certification. The current design proposal remains distinct from independent human sign-off.

## 2.x migration impact

The direct public component API and callback payloads are unchanged. The `Format` value now has operational meaning as a preferred MediaRecorder MIME type, with a safe fallback and truthful actual Blob type. Recording support detection now includes MediaRecorder capability; browser status messages are more explicit; resources are disposed more thoroughly. Existing 2.x documentation and assets remain untouched. See migration M74 in `MIGRATION-IMPACT-LEDGER.md`.
