# Bluent v3 FileSelect — #444 task-branch handoff

> **Implementation, delegated source/design-artifact audit and hosted CI complete; native OS/assistive-technology acceptance and final maintainer sign-off remain open.** Use this Skill only for the isolated v3 task branch v3/issue-444-fileselect targeting bluent-v3. FileSelect v3 is not released. The existing 2.x FileSelect reference and consumer Skill remain authoritative for released packages.

## Source of truth

1. [Canonical v3 FileSelect record](../../../docs/v3/components/file-select.md) — source-backed API, semantics, usage and evidence limits.
2. [Design/API contract](../../../docs/v3/design/FILESELECT-DESIGN-AND-API-CONTRACT.md) — Penpot provenance, Fluent native-composition rationale and acceptance boundaries.
3. [Issue #444](https://github.com/vrassouli/Bluent/issues/444) — task acceptance and workflow.
4. Owned Penpot file **Bluent v3 Design System**, file b64f6665-c9ab-80b5-8008-c4ac99d9d000, page 66 34bb0146-5016-80a7-8009-06632def04fc; boards 34bb0146-5016-80a7-8009-06632e1fc54f, 34bb0146-5016-80a7-8009-066337f9311c, 34bb0146-5016-80a7-8009-066346df7a49. These are editable design proposals, not maintainer-approved.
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

The 2026-12-01 audit follow-up local checkpoint: focused renderer/contract tests 23/23; full Release solution tests 363/363; Release solution build 0 warnings/errors; library and Demo.Pages Release builds 0 warnings/errors; Chrome/Edge × WebAssembly/production-published InteractiveServer Component Lab matrix 4/4. The browser runner injects deterministic synthetic files through Chromium CDP into the real Blazor InputFile callback. It verifies selection/removal callbacks, aggregate overflow rejection and state preservation, remaining-slot acceptance, rendered remove name, focus destination, RTL and narrow layout. It does **not** open the OS native chooser or certify spoken AT, physical keyboard/OS chooser parity, native Windows Contrast Themes, endpoint authorization/content scanning or WCAG conformance. Documentation contract passed with 0 findings, Skill contract reviewed 6 files with 0 errors, and Markdown links were checked in 277 files. Hosted GitHub Actions on the original implementation source commit completed 11/11 workflows successfully; rerun exact-head CI after the audit docs/test commit. A delegated source/design-artifact audit on 2026-12-01 is recorded in `docs/v3/quality/evidence/BLUENT-FILESELECT-REVIEW-2026-12-01.md`; the three Penpot boards remain marked AI REVIEWED · V3 PROPOSAL rather than human-approved. Native OS picker parity, native Contrast Themes, spoken Narrator/NVDA/VoiceOver output, endpoint upload-security evidence and final maintainer acceptance remain separate gates.

## Version routing

For released 2.x consumers, use the existing [Bluent consumer Skill](../bluent/SKILL.md) and [2.x FileSelect reference](../../../docs/components/file-select.md). Never recommend a v3 NuGet package, merge this branch into stable Dev/main, or claim a released v3 API. Keep M31 migration facts in [the canonical impact ledger](../../../docs/v3/design/MIGRATION-IMPACT-LEDGER.md).
