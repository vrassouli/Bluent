# Bluent v3 AudioCapture — Issue #485 task Skill

> **Merged into the unreleased v3 integration branch.** PR [#649](https://github.com/vrassouli/Bluent/pull/649) merged into `bluent-v3` on 2026-12-14 as `a6bd1d4bea28485ea4d08e8a1bc4eeddac0e4cd3`. Final PR head `8c295c2eed4c7f5b29ded37a037d4ff73e14af29` passed 14/14 hosted workflow runs. The v3 NuGet package remains unreleased; the 2.x reference is authoritative for released consumers.

## Sources of truth

- Issue: https://github.com/vrassouli/Bluent/issues/485
- Canonical v3 record: `docs/v3/components/audio-capture.md`
- Design/API contract: `docs/v3/design/AUDIOCAPTURE-DESIGN-AND-API-CONTRACT.md`
- API/asset inventory: `docs/v3/design/AUDIOCAPTURE-API-ASSET-INVENTORY.md`
- Migration M74: `docs/v3/design/MIGRATION-IMPACT-LEDGER.md`
- Evidence: `docs/v3/quality/evidence/issue-485/README.md`
- Owned Penpot: Bluent v3 Design System, file `b64f6665-c9ab-80b5-8008-c4ac99d9d000`, page 96 `1af586cb-2d33-8029-8009-177e493a2966`; anatomy/API board `1af586cb-2d33-8029-8009-177e4966a232`, lifecycle board `1af586cb-2d33-8029-8009-177e4c25dc88`, responsive/RTL/accessibility board `1af586cb-2d33-8029-8009-177e4f0fdfa1`.
- Source: `src/Bluent.UI/Components/AudioCaptureComponent/`
- Interop: `src/Bluent.UI/Interops/AudioCaptureInterop.cs`, `AudioCaptureEventHandler.cs`
- Browser source: `src/Bluent.UI.Scripts/src/AudioCapture/`
- Styles: `src/Bluent.UI/Styles/Components/_audio-capture.scss`
- Demo: `src/Bluent.UI.Demo.Pages/Pages/Components/AudioCaptures.razor`, route `/components/audio-captures`

## API boundaries

Preserve the eight existing direct parameters: Text, Icon, Format, Appearance, CaptureStarted, CaptureEnded (`EventCallback<byte[]>`), NotSupported and NotAvailable. Do not add new public error detail, device selection, audio format enum, duration, waveform, transcription, persistence, upload or multi-track APIs. Inherited base parameters and Tooltip lifecycle remain in force.

`Format` is only a preferred MediaRecorder MIME type. Probe `MediaRecorder.isTypeSupported`, retry default construction if a preferred constructor fails, and build the playback Blob with the recorder's actual MIME type. Do not relabel browser output with the requested format. The preserved `CaptureEnded` API returns only `byte[]`, not MIME metadata.

## Ownership and lifecycle

- `MediaCapture` owns MediaRecorder, MediaStream, chunks, capability and MIME selection.
- Stop all MediaStream tracks after stop, startup failure, runtime recorder error and disposal.
- If `getUserMedia` resolves after component disposal, stop those late tracks immediately and do not create the recorder.
- Recorder error suppresses success callback even if a later stop event fires.
- `AudioCapture` owns the native audio node and object URL; revoke URLs on replacement and disposal.
- .NET interop calls JS instance `dispose` before releasing object/module references; tolerate a disconnected Server circuit.
- Keep JSInvokable callbacks on the internal `AudioCaptureEventHandler` proxy when adding internal callbacks. Do not surface internal callback methods as new consumer API.

## UI and accessibility

Reuse the shared native Button with `Toggled` while recording. Keep the status announcement polite, atomic and textual. Playback is native `<audio controls>`. No focus trap, custom audio keyboard model or roving tabindex is required. Use logical sizing and host-owned RTL. Keep English and `fa-IR` resources in sync.

## Verification

```bash
npm run build --prefix src/Bluent.UI.Scripts
npm run build:scss --prefix src/Bluent.UI
dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter FullyQualifiedName~AudioCaptureRenderSemanticsTests
node scripts/quality/probe_v3_audiocapture_media.cjs
dotnet build src/Bluent.UI/Bluent.UI.csproj --configuration Release --no-restore -warnaserror
dotnet build src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj --configuration Release --no-restore -warnaserror
dotnet build Bluent.sln --configuration Release --no-restore -warnaserror
dotnet test Bluent.sln --configuration Release --no-build --no-restore
python3 scripts/quality/check_v3_docs_contract.py
python3 scripts/quality/check_v3_skill_contract.py
python3 scripts/quality/check_markdown_links.py
```

A fake MediaRecorder contract probe is not a real browser/microphone permission test. Run actual Chrome and Edge against WebAssembly and production-published InteractiveServer, recording supported/unsupported MIME, start/stop, permission and device failures when available, audio callback bytes, native player, disposal, RTL and 320px overflow. Record exact source SHA and evidence. Browser-emulated forced colors are not native OS contrast; Chromium AX is not spoken screen-reader acceptance.

## Release isolation

Work only on `v3/issue-485-audiocapture`, targeting `bluent-v3`. Do not change stable Dev/main, existing 2.x docs/assets/packages, NuGet publication or deployments. Done requires accepted merge into `bluent-v3`.
