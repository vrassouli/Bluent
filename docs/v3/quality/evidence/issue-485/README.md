# Issue #485 — AudioCapture evidence and delegated review

**Status:** implementation and delegated AI review complete; PR #649 is in Review against `bluent-v3`; unreleased until exact-head CI and merge.
**Reviewed source:** `738355c3be11715d5b5529a78ceec715bf17411f` (rebased on `ea787390f185f4b63492eddc85a02c9735e92ef1`; final evidence record is committed immediately after this source SHA).
**Review type:** AI-performed engineering, API, lifecycle, accessibility-semantics, documentation and runtime review. No independent human designer signature, maintainer approval, pixel-diff certification or spoken assistive-technology certification is claimed.

## Source and design provenance

- Issue: https://github.com/vrassouli/Bluent/issues/485
- Branch: `v3/issue-485-audiocapture`, based on `bluent-v3`.
- Owned Penpot: **Bluent v3 Design System**, file `b64f6665-c9ab-80b5-8008-c4ac99d9d000`, page 96 `1af586cb-2d33-8029-8009-177e493a2966`.
- Editable anatomy/API board `1af586cb-2d33-8029-8009-177e4966a232`; media lifecycle board `1af586cb-2d33-8029-8009-177e4c25dc88`; responsive/RTL/accessibility board `1af586cb-2d33-8029-8009-177e4f0fdfa1`.
- Public contract: `docs/v3/components/audio-capture.md`.
- Design/API decision record: `docs/v3/design/AUDIOCAPTURE-DESIGN-AND-API-CONTRACT.md`.
- API/asset inventory: `docs/v3/design/AUDIOCAPTURE-API-ASSET-INVENTORY.md`.
- Migration: `docs/v3/design/MIGRATION-IMPACT-LEDGER.md`, M73.
- Task Skill: `.agents/skills/bluent-v3-audiocapture/SKILL.md`.

## Retained browser evidence

`browser/audiocapture-interactiveserver-chrome.json` is the retained successful Chrome run from pre-rebase source SHA `126831ae9288497cd1686ea54ed865b298cf3099`. It records **21/21 assertions passed**, zero browser exceptions/console errors, and a successful SignalR WebSocket handshake (HTTP 101). This run is historical evidence for that exact SHA, not a fresh browser pass on the rebased commit.

Environment: Chrome `159.0.8154.58`, published Release `Bluent.UI.Demo.SSR` hosted in Production, dedicated `InteractiveServer` route `/compatibility/audio-captures-server`, local loopback origin, Chrome fake media-device and fake permission UI. The host grants the `audioCapture` browser permission to the local test origin. This tests browser recording and Blazor Server interaction without opening or reading a physical microphone.

The 21 assertions cover:

1. Chrome CDP endpoint and the interactive Server circuit.
2. Two enabled capture controls, `aria-pressed` initial state and polite/atomic status regions.
3. Secure-context `getUserMedia` and `MediaRecorder` availability.
4. Capture Button focus and sequential Tab navigation through both controls.
5. Native Blazor event dispatch and shared Bluent Button `OnClick` forwarding.
6. Enter starts recording using native Button keyboard activation; the button emits one click and enters `aria-pressed=true` / `recording`.
7. Space stops recording using native Button keyboard activation; the button emits one click and returns to `aria-pressed=false`.
8. Stop/finalization, non-empty recorded Blob, actual output MIME (`audio/webm;codecs=opus`) and captured size (13,618 bytes in the retained run).
9. Native `<audio controls>` with a Blob URL.
10. Microphone track state changed to `ended`, with `stop()` observed.
11. Object URL created from the actual Blob MIME and byte size.
12. 320px viewport without horizontal document/body overflow.
13. RTL host direction inherited without overflow.
14. Component unmount called `dispose`, stopped media tracks, and revoked the generated Blob URL.
15. Successful SignalR handshake (HTTP 101) and no page exceptions or console errors.

Screenshots are retained beside the JSON:

- `browser/audiocapture-interactiveserver-chrome-desktop.png` — 1280 × 900.
- `browser/audiocapture-interactiveserver-chrome-320px.png` — 320 × 800.

These are diagnostic browser captures from a fake-media Chrome session. They are not native OS contrast-mode captures, a screenshot pixel comparison with Penpot, or spoken assistive-technology results.

## Deterministic media lifecycle tests

Run with:

```bash
node scripts/quality/probe_v3_audiocapture_media.cjs
```

The fake `MediaRecorder` contract probe covers **9/9 assertions passed**:

- supported preferred MIME is supplied to the recorder and the actual output MIME is retained;
- unsupported preferred MIME falls back without mislabelling output;
- constructor rejection retries with the browser default;
- insecure HTTP context maps to the secure-context failure without calling `getUserMedia`;
- permission denial maps to a stable internal reason;
- disposal stops tracks and suppresses a late success callback;
- disposal racing pending `getUserMedia` stops the late stream and does not create a recorder;
- active recorder runtime error maps to a failure and suppresses success;
- an already-inactive recorder error immediately detaches event handlers and releases microphone tracks.

The fake probe is deterministic logic coverage; it is not a substitute for browser permission prompts, a physical microphone, OS audio devices or real encoder compatibility.

## Focused component tests

`tests/RegexSampleGeneratorTest/AudioCaptureRenderSemanticsTests.cs` covers:

- static HtmlRenderer output, forwarded root attributes, native button and toggle semantics, playback host and polite status region;
- the exact eight direct public component parameters and `CaptureEnded : EventCallback<byte[]>` contract;
- responsive/logical stylesheet integration and token usage;
- MIME/disposal/resource ownership source guards;
- actual embedded English and `fa-IR` resource lookup.

Command:

```bash
dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj \
  --configuration Release --no-restore \
  --filter FullyQualifiedName~AudioCaptureRenderSemanticsTests
```

## Review findings resolved

| Severity | Finding | Resolution |
|---|---|---|
| High | `Format` was not negotiated against `MediaRecorder`; actual browser MIME could differ from the requested value. | Added capability probing, preferred MIME construction, default fallback and truthful internal Blob MIME. Preserved the public byte-array callback. |
| High | Microphone tracks could remain active when component disposal raced `getUserMedia` or when recording failed. | Added track ownership and cleanup for stop, startup failure, recorder error, normal disposal and late stream resolution. |
| High | Browser object URLs could survive replacement/disposal. | Centralized URL revocation and verified on component unmount in Chrome. |
| Medium | `getUserMedia` support was not sufficient to claim `MediaRecorder` support. | Capability checks now distinguish `MediaRecorder` from microphone access and map unsupported recorder failure to `NotSupported`. |
| Medium | Permission/device/runtime failures were collapsed into a generic message. | Added internal failure reasons and English/Persian localized user-facing status messages without expanding public callback API. |
| Medium | Recording state and completion/failure were not announced in an explicit text status region. | Added a polite, atomic status region and shared Button pressed state. |
| Medium | Native player sizing could exceed a narrow/RTL host. | Added logical inline constraints and inspected 320px and RTL viewport behavior. |

## Evidence boundaries and remaining limitations

- Real-browser evidence retained for the original task SHA is **Chrome + Production InteractiveServer only** (21/21 assertions, including Enter/Space and Tab behavior). A fresh post-rebase local rerun was attempted but Chrome DevTools became unavailable before assertions; no pass is claimed on the rebased SHA. Edge and WebAssembly render-mode runs were not completed locally for this task.
- Browser media input is Chrome's fake media device. Physical microphone hardware and native OS permission UI were not tested.
- OS-level Windows High Contrast/Contrast Themes, native forced-colors behavior, Narrator/NVDA/VoiceOver speech and native reduced-motion settings were not exercised. CSS/DOM inspection does not certify those surfaces. The browser probe verifies native focusability, sequential Tab order, Enter activation and Space activation in Chrome.
- Penpot boards are AI-authored editable engineering proposals. Design/API and source parity were reviewed by the agent; this does not imply a human designer sign-off or pixel-diff certification.
- The focused component tests verify native Button/ARIA rendering and `fa-IR`/English resource lookup. The real browser probe also verifies focus order, Enter start and Space stop.
- The public `CaptureEnded` contract intentionally remains `byte[]`; MIME metadata is not exposed through that public callback. The component uses actual Blob MIME internally for playback.
- No waveform, transcription, upload/persistence, multi-track, recording duration limit or device selection was added.
- Markdown local links: **439 Markdown files checked**.
- v3 docs contract: **PASS, 0 findings**.
- v3 Skills contract: **PASS, 7 reviewed files, 0 errors**.
- TypeScript ESM and Global bundles: **both compiled successfully**.
- Sass build: **passed**.
- Full Bluent.sln Release build with warnings as errors: **0 warnings, 0 errors**.
- Full Bluent.sln Release tests on rebased source: **718 passed, 0 failed, 0 skipped** (includes the current `bluent-v3` base and AudioCapture changes).
- `git diff --check`: **passed**.
- These local results were rerun after rebasing onto `bluent-v3` commit `ea787390f185f4b63492eddc85a02c9735e92ef1`. The earlier task-head GitHub Actions belonged to pre-rebase SHA `126831ae9288497cd1686ea54ed865b298cf3099` and are historical only; exact-head hosted CI is dispatched separately for reviewed SHA `1eb2d4c710485e32cb7304a5fe0cf222fae760b3` before merge.

## Rebase and delegated review record

- Rebased the task commit onto current `bluent-v3` head `ea787390f185f4b63492eddc85a02c9735e92ef1`; reviewed task commit: `1eb2d4c710485e32cb7304a5fe0cf222fae760b3`.
- Resolved the migration-ledger collision by preserving PropertyEditor as M72 and moving AudioCapture to M73; all AudioCapture links and the task Skill now reference M73.
- Resolved the generated CSS collision by keeping both source SCSS component imports and regenerating the minified bundle with the repository's `BuildBundlerMinifier2022` target. The output contains both `.bui-audio-capture` and `.bui-property-editor`.
- Updated the shared compiled-DLL lifecycle fixture to construct the current internal `AudioCaptureEventHandler` proxy through reflection, instead of the removed component-coupled constructor, and to initialize a recorder before testing Stop-await semantics. It now separately asserts that Stop before first Record is a lazy no-op. The harness passes **151 actual compiled Bluent.UI lifecycle assertions**.
- The compiled CLR contract gate caught two accidental API changes before acceptance: a new public `GetClasses()` override and a changed `OnAudioCaptured(byte[])` return type (`void` to `Task`). Both were corrected without regenerating the inventory snapshot: the component-specific class now lives in Razor markup, the original public `[JSInvokable] void OnAudioCaptured(byte[])` compatibility signature is retained, and the internal async callback goes through a private `HandleAudioCapturedAsync` method and `AudioCaptureEventHandler` proxy. Exact compiled API verification now passes: **140 public CLR types / 8 shared owned bases / 854 declared component properties / 23 shared-base properties; zero contract drift**.
- No blocking source, API, lifecycle, renderer, localization or documentation findings remained after the rebase. No public AudioCapture parameter or callback signature changed.
- Rebased verification: TypeScript ESM/Global bundle builds pass; Sass passes; focused AudioCapture renderer/API/CSS tests 5/5; fake MediaRecorder lifecycle probe 9/9; Bluent.UI and Demo.Pages Release builds 0 warnings/errors; full Release solution build 0 warnings/errors; full Release tests 718/718; compiled CLR API contract no drift; public inventory 20/20; interaction source contract 36/36; compiled interop lifecycle harness 151/151 (includes no-op Stop before initialization, awaited Stop after Record, disposal/circuit-error paths); docs contract 0 findings; Skill contract 7 reviewed files / 0 errors; 439 Markdown files link-checked; `git diff --check` passes.
- The Penpot plugin was unavailable for a fresh visual re-open during this rebase because its browser tab was suspended. Existing editable anatomy/API, lifecycle and responsive/RTL/accessibility boards remain referenced above; this report does not claim a new pixel-diff or human sign-off.
- Hosted exact-head Actions are to be rerun against the final pushed PR SHA; pre-rebase workflow successes are not counted as current-head CI.

## Release isolation

All changes are confined to `v3/issue-485-audiocapture` and target `bluent-v3`. No stable `Dev`/`main` branch, released 2.x docs/assets, NuGet package, deployment or stable demo was changed or published. Issue #485 is in Review with PR #649 targeting `bluent-v3`; it remains unreleased until the rebased exact-head checks pass and the PR is accepted and merged into `bluent-v3`. Project #5 must move to Done only after that merge.

## Merge and migration-ledger reconciliation (2026-12-23)

GitHub confirms PR #649 merged into `bluent-v3` on 2026-12-14 as `a6bd1d4bea28485ea4d08e8a1bc4eeddac0e4cd3`. Final PR head `8c295c2eed4c7f5b29ded37a037d4ff73e14af29` passed 14/14 hosted workflows. Earlier status text above describing PR #649 as “in Review”, awaiting merge, or exact-head CI is a historical pre-merge checkpoint and is superseded by this reconciliation.

The correct current Migration Impact Ledger mapping is **M74**. Older paragraphs in this evidence snapshot that attribute AudioCapture to M73 were written during an earlier ledger-number collision and are stale; M73 is Chart composition, M74 is AudioCapture, and M75 is HierarchyTreeBrowser. The migration ledger, canonical component reference, task Skill and the Issue #424 audit all use M74.

The v3 source is integrated into `bluent-v3` but is not released as a NuGet package. No stable 2.x branch, package, tag or deployment was changed. This reconciliation does not claim a Project #5 status transition.
