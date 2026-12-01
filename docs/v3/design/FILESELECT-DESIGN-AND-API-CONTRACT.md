# FileSelect — design and API contract (#444)

> **Working design status: AI-reviewed proposal, not maintainer-approved.** Implementation branch: `v3/issue-444-fileselect` → `bluent-v3`. This contract applies only to isolated v3 work; it does not revise the released 2.x component.

## 1. Design provenance

- Project-owned Penpot file: **Bluent v3 Design System**
- File ID: `b64f6665-c9ab-80b5-8008-c4ac99d9d000`
- Page: **66 · FileSelect · Fluent file-selection pattern & contract · #444**
- Page ID: `34bb0146-5016-80a7-8009-06632def04fc`
- Board 1 — anatomy, public API and visual states: `34bb0146-5016-80a7-8009-06632e1fc54f`
- Board 2 — selection policy, callbacks, focus and ARIA: `34bb0146-5016-80a7-8009-066337f9311c`
- Board 3 — themes, RTL, responsive and Fluent crosswalk: `34bb0146-5016-80a7-8009-066346df7a49`

The page and its three boards are editable native Penpot boards and text/shape layers, not a flattened image. They were exported and visually inspected after correcting text sizing and wrapping. This is design-artifact inspection, not automated visual-regression evidence or maintainer approval. The project-owned file's provenance is recorded in [BLUENT-V3-PENPOT.md](BLUENT-V3-PENPOT.md).

## 2. Fluent reference and deliberate composition

The upstream Fluent 2 Web Components catalog and Storybook were inspected as a pattern reference. The visible Web Components catalog contains Button, Field, Label, TextInput and related primitives, but no dedicated file-selection/file-upload component entry. The comparison baseline is `@fluentui/web-components@3.1.3`.

- [Fluent 2 Web Components catalog](https://fluent2.microsoft.design/components/web/web-components)
- [Fluent Web Components Storybook](https://fluentuipr.z22.web.core.windows.net/heads/master/web-components/storybook/index.html)
- [Package/version reference](https://www.npmjs.com/package/@fluentui/web-components)
- [Microsoft Learn overview](https://learn.microsoft.com/fluent-ui/web-components/)

The design uses a **native file-picker composition**, not a claimed one-to-one Fluent FileSelect element:

| Concern | Bluent composition | Deliberate decision |
| --- | --- | --- |
| Choose files | Native Blazor `InputFile` activated by Bluent `Button` | Keep browser/OS chooser, keyboard behavior and native file access. |
| Selected items | Bluent list rows with file-type icon, name and size | Preserve `SelectedFile` and the extension-to-icon map. |
| Remove | Transparent Bluent `Button` per row | Localized accessible name includes that file's name. |
| Capacity | Bluent `MaxFiles` policy | One aggregate cap across picker openings; oversized batches rejected atomically. |
| Feedback | Localized `role="alert"` | Rejection is discoverable without partial acceptance or state loss. |
| Layout/theme | Existing Bluent Button and theme roles; logical CSS properties | No draft global token names and no new global tokens. |

Microsoft documents Fluent Web Components as framework-agnostic W3C custom elements built on FAST. Bluent remains a Blazor component using its own native component API; it does not embed or depend on the Fluent Web Components package. See the [Microsoft Learn overview](https://learn.microsoft.com/fluent-ui/web-components/).

## 3. Public API boundary

Preserve the existing component surface in the v3 branch:

- Parameters: `Text`, `Icon`, `Accept`, `ShowFileInfo`, `AllowRemove`, `Disabled`, `Appearance`, `Shape`, `MaxFiles`.
- Callbacks: `OnChange`, `OnFileSelected`, `OnFileRemoved`.
- Public methods: `Remove(SelectedFile)`, `Clear()`, `GetIcon(string)`.
- Selected model: `SelectedFile(IBrowserFile File)`.


The direct list above is not the entire inherited consumer surface. `FileSelect` inherits `Class`, `Style`, capture-unmatched `AdditionalAttributes`, computed `Id`, `Tooltip`, `TooltipContent`, `TooltipPlacement`, `TooltipAppearance`, `DisplayTooltipArrow`, `SetStateHasChanged()` and `DisposeAsync()` from `BluentUiComponentBase` / `BluentComponentBase`. The canonical component reference records their types and defaults. Tooltip registration/cleanup is owned by the inherited `ITooltipService` lifecycle.

No upload API, progress contract, custom drop zone, file persistence, server-side validation, `InputBase` value binding or new parameter is introduced.

## 4. Decisions resolved for issue #444

1. **Aggregate limit:** current selected count plus the entire new `FileCount` must not exceed `MaxFiles`.
2. **Atomic rejection:** reject an oversized incoming batch as one unit and preserve prior selection.
3. **Safe Blazor API use:** inspect `InputFileChangeEventArgs.FileCount` before calling `GetMultipleFiles`; do not give it a lower capacity than the reported count.
4. **Single-mode compatibility:** `MaxFiles == 1` selects one file and replaces an earlier file.
5. **Zero/negative capacity:** `MaxFiles <= 0` disables selection and accepts nothing.
6. **Runtime cap reduction:** when the new limit remains greater than one, preserve existing selections and block further additions until below the cap. When reduced to one, retain the established single-file replacement behavior: the next accepted one-file selection replaces the previous collection.
7. **Callback determinism:** await item-level events in order, then emit one final `OnChange` snapshot.
8. **Removal semantics:** update state before notifying consumers; snapshots are copies of the final state.
9. **Focus after removal:** return focus to the surviving list or the component content after the last item is removed.
10. **Chooser boundary:** `Accept` is a browser hint, never content validation or authorization.

## 5. Callback sequence

| Action | Expected sequence |
| --- | --- |
| Accept multi-file batch | `OnFileSelected` once per accepted item (input order) → one `OnChange(finalSnapshot)`. |
| Replace one file | `OnFileRemoved(old)` → `OnFileSelected(new)` → `OnChange([new])`. |
| Remove one file | Commit removal → `OnFileRemoved(file)` → `OnChange(remainingSnapshot)`. |
| Clear | Commit empty list → `OnFileRemoved` in prior list order → one `OnChange(empty)`. |
| Cancel/reject | No file callback and no `OnChange`. |

The synchronous public `void Remove` and `void Clear` signatures are preserved and enqueue the same sequential asynchronous callback pipeline on the component dispatcher. A consumer calling these compatibility methods cannot await completion through their return value; the interactive UI event paths do await the callback sequence.

## 6. Accessibility, localization and responsive rules

- The visible native Bluent Button is the keyboard tab stop for opening the picker; Enter/Space retain normal Button behavior.
- Native `InputFile` is activated programmatically and excluded from a duplicate tab stop.
- Group and file-list names are localized.
- Filenames render as encoded text with `dir="auto"`; long names can wrap.
- Remove actions expose localized names containing the actual filename.
- After removal, focus returns to the surviving list or to the component content if the list became empty.
- Capacity rejection uses localized `role="alert"` feedback. English and Persian `fa-IR` resources are included.
- Logical CSS properties support RTL. Forced-colors and reduced-motion accommodations are provided.
- The consumer/server owns file authorization, size checks, content inspection, allow-lists, storage and malware scanning.

## 7. Implementation parity checklist

| Design element | Implementation | Current local evidence |
| --- | --- | --- |
| Native chooser + Bluent trigger | `FileSelect.razor` | HtmlRenderer trigger and native `InputFile` tests |
| Single/multiple capacity | `FileSelect.razor.cs` | `CanAcceptBatch` boundary cases |
| Atomic rejection | `HandleFileChangedAsync` | Chrome/Edge × WebAssembly/production-published InteractiveServer synthetic-file probe: rejected batch preserves the existing item and emits no selection callbacks in all four cells |
| File-specific accessible remove name | `GetRemoveAccessibleName` + resources | The four-cell browser probe verifies the rendered remove button has the selected filename in its accessible name; NVDA 2026.3 Speech Viewer confirms the filename-specific remove name and FileSelect selection/removal/overflow announcements on Windows 11 + Edge |
| Focus restore | `OnAfterRenderAsync` | The four-cell synthetic-file probe verifies the logical focus destination; the Windows 11 native-picker smoke separately verifies physical Tab traversal in the OS dialog |
| Light/dark and RTL layout | `_file-select.scss` | Penpot specimens and the four-cell browser matrix cover light/dark, RTL and 320px reflow within the tested browser scope |
| Persian feedback | `FileSelectResources.fa-IR.resx` | Focused HtmlRenderer fa-IR resource test passes (HTML-decoded output); NVDA speech transcript coverage in this task is English-only |

## 8. Evidence checkpoint — 2026-12-01

- Focused HtmlRenderer/contract tests: **23/23**, including inherited base API reflection and root Class/Style/id/aria attribute forwarding.
- Bluent.UI Release build and Bluent.UI.Demo.Pages Release build with -warnaserror: **0 warnings / 0 errors**; full Release solution suite **363/363**.
- Component Lab real-browser matrix: **Chrome/Edge × WebAssembly/Production-published InteractiveServer, 4/4 cells passed**. Deterministic synthetic files enter the real Blazor InputFile pipeline through Chromium CDP. Checks include accepted selection callbacks, remove callbacks, cumulative capacity, atomic rejection when one slot remains, preservation of prior selection/no callbacks on rejection, remaining-slot acceptance, per-file accessible remove name, focus destination, single-file replacement, disabled full multi mode, RTL and 320px reflow.
- All four browser runs completed with no observed application HTTP failures or unhandled JavaScript exceptions; Production-published Server runs completed a real SignalR/WebSocket handshake.
- Separate **Windows 11 + Edge native-picker smoke**: the actual Windows Open dialog opened from FileSelect; UI Automation exposed dialog roles/names (File name, Files of type, Open, Cancel, Upload from mobile); Tab traversal reached the picker controls; a local temporary PDF-named fixture was selected through the dialog, rendered in FileSelect with filename/size and then removed. This is a bounded single-file native picker round trip.
- Separate **Windows High Contrast Black** visual spot-check: text, labels/icons, status and focus border remained distinguishable in the live Edge showcase; original OS accessibility state restored (HighContrast=False, flags 126).
- Browser probe runner/source guard passes. Documentation contract: 0 findings. Skill contract: 6 files / 0 errors. Markdown links: 277 files checked.
- Hosted exact-head GitHub Actions on implementation commit d978c44d965df93b0718f8205ef751563eb128a3 and audit commit 60f88988d8420e274e2cad32bd5ef9c0cd6c54f5: **11/11 workflows successful** on each; the audit commit's compatibility-browser workflow completed 30/30 jobs.

The native picker and High Contrast evidence above is Windows 11 + Edge only; it does not establish macOS/Linux picker parity, exhaustive native multi-file behavior or other-browser behavior. NVDA 2026.3 Speech Viewer has a focused transcript pass for the FileSelect trigger/empty state, single and multiple selection, filename-specific removal, atomic-overflow alert and count updates. Narrator and VoiceOver are not separate #444 acceptance gates; no cross-reader parity or raw audio recording is claimed. The High Contrast check is one bounded theme/platform spot-check, not comprehensive WCAG conformance. The component itself does not implement upload: endpoint authorization, content/type and size policy, scanning, storage and persistence remain consumer/server responsibilities. The three archival Penpot boards remain marked AI REVIEWED · V3 PROPOSAL as provenance. The delegated product/design decision for FileSelect #444 is ACCEPT; no separate human designer/maintainer approval is an acceptance gate. A subsequent commit needs a fresh exact-head hosted CI run.

## 9. Delegated decision and scope boundaries

**Delegated product/design decision: ACCEPT.** Under the user's explicit delegation, the FileSelect v3 composition, API boundary, selection semantics, accessibility behavior and responsive/RTL direction are accepted. No human designer or maintainer sign-off is required as a separate acceptance gate. The Penpot AI REVIEWED · V3 PROPOSAL badge remains provenance and does not override this recorded decision.

NVDA 2026.3.0.58174 Speech Viewer was tested on Dev01 / Windows 11 / Edge 158.0.4370.45 against the Debug WebAssembly showcase. It confirmed the FileSelect trigger/empty state, a single-file selection/removal, the capacity-three atomic overflow alert, successful three-file multiple selection and removal/capacity recovery. See [BLUENT-FILESELECT-NVDA-EDGE-2026-12-01.json](../quality/evidence/BLUENT-FILESELECT-NVDA-EDGE-2026-12-01.json). Narrator and VoiceOver are not separate acceptance gates; no cross-reader parity or raw audio recording is claimed.

Not tested and not required to block #444: macOS/Linux native chooser parity; exhaustive other-browser/native multi-file behavior; consumer-owned upload endpoint authorization, size/type/content validation, scanning and persistence; and comprehensive WCAG certification. These are explicit scope boundaries. Exact-head GitHub Actions must be green before integration. The component remains unreleased and PR #581 is not merged.
