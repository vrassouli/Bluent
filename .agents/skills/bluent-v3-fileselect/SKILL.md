# Bluent v3 FileSelect — #444 task-branch handoff

> **Implementation, delegated product/design decision, source/API audit, Windows 11 native-picker/keyboard, High Contrast Black and NVDA Speech Viewer checks complete. No human approval gate is required for FileSelect #444.** Use this Skill only for the isolated v3 task branch v3/issue-444-fileselect targeting bluent-v3. FileSelect v3 is not released. The existing 2.x FileSelect reference and consumer Skill remain authoritative for released packages.

## Source of truth

1. [Canonical v3 FileSelect record](../../../docs/v3/components/file-select.md) — source-backed API, semantics, usage and evidence limits.
2. [Design/API contract](../../../docs/v3/design/FILESELECT-DESIGN-AND-API-CONTRACT.md) — Penpot provenance, Fluent native-composition rationale and acceptance boundaries.
3. [Issue #444](https://github.com/vrassouli/Bluent/issues/444) — task acceptance and workflow.
4. Owned Penpot file **Bluent v3 Design System**, file b64f6665-c9ab-80b5-8008-c4ac99d9d000, page 66 34bb0146-5016-80a7-8009-06632def04fc; boards 34bb0146-5016-80a7-8009-06632e1fc54f, 34bb0146-5016-80a7-8009-066337f9311c, 34bb0146-5016-80a7-8009-066346df7a49. These are editable design artifacts. The operative delegated product/design decision for FileSelect #444 is ACCEPT, recorded in the audit report and PR; no separate human approval gate applies.
5. Component source: src/Bluent.UI/Components/FileSelectComponent/; style source src/Bluent.UI/Styles/Components/_file-select.scss.
6. Showcase: /components/file-selects, src/Bluent.UI.Demo.Pages/Pages/Components/FileSelects.razor. Representative Lab specimen: /component-lab, src/Bluent.UI.Demo.Pages/Pages/Components/ComponentLab.razor.
7. Renderer tests: tests/RegexSampleGeneratorTest/FileSelectContractTests.cs. Browser probe: scripts/quality/run_v3_component_lab.ps1 and scripts/quality/probe_v3_component_lab.mjs; source guard: scripts/quality/check_v3_component_lab.py.

## Public contract

- Package/namespace: Bluent.UI / Bluent.UI.Components.
- Retain Text, Icon, Accept, ShowFileInfo, AllowRemove, Disabled, Appearance, Shape, MaxFiles, OnChange, OnFileSelected, OnFileRemoved, Remove, Clear, GetIcon.
- SelectedFile.File wraps IBrowserFile.

- Also inherited: `Class`, `Style`, `AdditionalAttributes`, computed `Id`, `Tooltip`, `TooltipContent`, `TooltipPlacement`, `TooltipAppearance`, `DisplayTooltipArrow`, `SetStateHasChanged()` and `DisposeAsync()` from `BluentUiComponentBase` / `BluentComponentBase`. See the canonical reference for types/defaults and tooltip lifecycle ownership.
- Do not invent a Multiple parameter: multi mode derives from MaxFiles > 1.
- Do not add upload/persistence/virus-scan/server-authorization APIs, a custom drop zone, InputBase binding, upload progress or new global tokens.

## Non-negotiable behavior

- MaxFiles == 1: one-file replacement remains available.
- MaxFiles <= 0: zero capacity; picker is disabled.
- MaxFiles > 1: aggregate capacity is current selected count plus the entire incoming event count. Reject the entire batch if it exceeds the remaining capacity, preserve the old selection and show localized role=alert; never silently truncate or partially accept.
- Check InputFileChangeEventArgs.FileCount before GetMultipleFiles so the latter is never called with an insufficient maximum.
- With one slot left, the picker enters single-select mode. At full capacity, the multi picker remains visible but disabled. Removing a file frees one slot.
- Await OnFileSelected in input order then one final OnChange snapshot. Replacement awaits old removal(s), new selection, then snapshot. Removal/clear commits state first, awaits removal callbacks in previous order, then one snapshot. Rejected/cancelled selection emits no file callbacks.
- Snapshot collections are detached array copies, not immutable collections. UI event paths await callbacks sequentially. The legacy synchronous `void Remove/Clear` methods enqueue the same asynchronous pipeline, so callers cannot await completion through those methods.
- Remove buttons have localized names/titles containing the actual filename. After removal, restore focus to the remaining file list or component content after the final item.
- Accept is only a browser/OS chooser hint. The receiving application must validate authorization, byte-size, file content/type, safe storage name, scanning and persistence independently.

## Verification

Run from the repository root:

    dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter FullyQualifiedName~FileSelectContractTests
    dotnet build src/Bluent.UI/Bluent.UI.csproj --configuration Release --no-restore -warnaserror
    dotnet build src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj --configuration Release --no-restore -warnaserror
    python scripts/quality/check_v3_component_lab.py
    python scripts/quality/check_v3_docs_contract.py
    python scripts/quality/check_v3_skill_contract.py

The 2026-12-01 audit follow-up local checkpoint: focused renderer/contract tests **23/23**; full Release solution tests **363/363**; Release solution build **0 warnings / 0 errors**; library and Demo.Pages Release builds **0 warnings / 0 errors**; Chrome/Edge × WebAssembly/production-published InteractiveServer Component Lab matrix **4/4**. The browser runner injects deterministic synthetic files through Chromium CDP into the real Blazor InputFile callback and checks selection/removal callbacks, aggregate overflow rejection and state preservation, remaining-slot acceptance, accessible remove names, focus destination, RTL and narrow layout.

A separate **Windows 11 + Edge native-picker smoke** now opens the actual OS Open dialog from the FileSelect trigger. UI Automation exposes semantic roles and names for File name, Files of type, Open, Cancel and Upload from mobile; physical Tab reaches the latter controls in sequence. A temporary PDF-named fixture selected through the dialog is rendered in FileSelect with filename/size and a filename-specific remove button; removing it clears the selection. A native **Windows High Contrast Black** spot-check also passed; the browser view remained distinguishable, and the system setting was restored (HighContrast=False, flags 126). These are bounded platform smoke tests, not full platform certification.

NVDA 2026.3.0.58174 Speech Viewer was exercised on Dev01 / Windows 11 / Edge 158.0.4370.45 against /components/file-selects using the Debug WebAssembly demo. Speech Viewer transcripts confirm the empty-state group/trigger, single-file update and removal, capacity-three atomic overflow alert, valid three-file selection (Selection updated · 3 of 3 files.), and removal/capacity recovery (Selection updated · 2 of 3 files.). Machine-readable evidence: docs/v3/quality/evidence/BLUENT-FILESELECT-NVDA-EDGE-2026-12-01.json. Narrator and VoiceOver are not separate acceptance gates for #444; no cross-reader parity or raw audio recording is claimed.

Hosted GitHub Actions passed **11/11 workflows** on audit commit 60f88988d8420e274e2cad32bd5ef9c0cd6c54f5; its compatibility browser workflow completed **30/30 jobs**. The original implementation commit also completed 11/11. Any later PR commit requires its own exact-head CI check.

Not task blockers: macOS/Linux native picker parity, exhaustive native multi-file/other-browser behavior, consumer-owned upload endpoint authorization/content validation/scanning/storage, and comprehensive WCAG certification. These boundaries do not require a user-run test or external human approval. The delegated product/design decision for this task is ACCEPT; PR #581 should proceed through exact-head CI and integration without awaiting a human designer/maintainer sign-off.

## Version routing

For released 2.x consumers, use the existing [Bluent consumer Skill](../bluent/SKILL.md) and [2.x FileSelect reference](../../../docs/components/file-select.md). Never recommend a v3 NuGet package, merge this branch into stable Dev/main, or claim a released v3 API. Keep M31 migration facts in [the canonical impact ledger](../../../docs/v3/design/MIGRATION-IMPACT-LEDGER.md).

## Follow-up: FileSelect static asset URLs — Issue #665

- Issue: https://github.com/vrassouli/Bluent/issues/665; task branch: `v3/issue-665-fileselect-asset-path`; PR targets `bluent-v3` only.
- Keep the public static `FileSelect.GetIcon(string)` signature and its root-relative `_content/Bluent.UI/assets/file-types/*.svg` values unchanged for compatibility. The Razor component must resolve the selected icon path against `NavigationManager.BaseUri` before rendering so GitHub Pages/project sub-path deployments do not lose their application prefix.
- Focused regression tests are in `tests/RegexSampleGeneratorTest/FileSelectContractTests.cs`. All 14 published file-type SVGs are checked by `scripts/quality/check_v3_fileselect_static_assets.py`; run it against the published demo `wwwroot` directory.
- Design/engineering flow board: canonical Bluent v3 Design System Penpot file, page 66, board `7a328fe9-730b-808a-8009-1fe1fcb3350b`.
- Evidence and the separate deployment boundary are recorded in [Issue #665 evidence](../../../docs/v3/quality/evidence/issue-665/README.md). The Pages deployment workflow lives in the separate `Bluent-V3-Demo` repository; do not claim a live post-deploy check until that repo's workflow has run against the merged v3 commit.
