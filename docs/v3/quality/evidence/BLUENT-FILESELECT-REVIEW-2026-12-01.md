# FileSelect (#444) — delegated technical and design audit

**Review date:** 2026-12-01
**Reviewed source head:** `d978c44d965df93b0718f8205ef751563eb128a3`
**Task branch / target:** `v3/issue-444-fileselect` → `bluent-v3`
**PR:** [#581](https://github.com/vrassouli/Bluent/pull/581)
**Decision:** Source/design-structure audit passes; the Windows 11 native picker/keyboard and Windows High Contrast Black smoke checks also pass within the recorded scope. FileSelect remains an unreleased v3 proposal. Spoken screen-reader acceptance, cross-OS parity and independent human maintainer/design sign-off are not claimed.

## 1. Scope reviewed

Reviewed the FileSelect Razor/C# implementation, selected-file model, SCSS and compiled component stylesheet, localization resources, HtmlRenderer contract tests, Component Lab fixture and CDP probe, showcase, canonical reference, design/API contract, migration row, task Skill, and Penpot Page 66. Compared the implementation with the original `bluent-v3` base and the approved atomic-overflow policy recorded on #444.

The prior defects carried forward from #411/#552/#553 are addressed in the reviewed source:
- remove actions expose a localized accessible name/title containing the specific filename;
- `Accept` is a chooser hint, not a validation or security boundary;
- `MaxFiles` is enforced cumulatively across picker openings;
- an over-capacity batch is rejected atomically, prior state is preserved, and localized alert feedback is rendered.

## 2. Public API inventory

### Direct FileSelect surface

**Parameters:** `Text` (null), `Icon` (null), `Accept` (null), `ShowFileInfo` (true), `AllowRemove` (true), `Disabled` (false), `Appearance` (`ButtonAppearance.Default`), `Shape` (`ButtonShape.Rounded`), and `MaxFiles` (1).

**Callbacks:** `OnChange(EventCallback<IEnumerable<SelectedFile>>)`, `OnFileSelected(EventCallback<SelectedFile>)`, and `OnFileRemoved(EventCallback<SelectedFile>)`.

**Public members:** `Remove(SelectedFile)`, `Clear()`, and `GetIcon(string)`. The selected-file model remains `SelectedFile(IBrowserFile File)`. Multi-select is derived from `MaxFiles > 1`; no new `Multiple`, upload, persistence, progress, drop-zone, or `InputBase` value-binding API is introduced.

### Inherited public surface

FileSelect inherits `BluentUiComponentBase` and `BluentComponentBase`. The complete consumer surface therefore also includes:
- `Class` and `Style` (null by default);
- `AdditionalAttributes` (capture-unmatched-values dictionary; null by default);
- `Id` (public computed property; uses a supplied `id` attribute or generates an identifier);
- `Tooltip` and `TooltipContent` (null by default), `TooltipPlacement` (`Placement.Top`), `TooltipAppearance` (`PopoverAppearance.Default`), and `DisplayTooltipArrow` (false);
- inherited `SetStateHasChanged()` and `DisposeAsync()`.

The published v3 API inventory was incomplete because it listed only FileSelect's direct members. The canonical reference and design contract are being corrected to include this inherited surface; no source API change is needed.

### Runtime dependencies and lifetime

- Blazor `InputFile` supplies the native browser file-selection event and `IBrowserFile` handles.
- `IDomHelper` is injected by FileSelect and activates the hidden `InputFile` from the visible Bluent Button using the existing JS module's `invokeClickEvent` helper.
- `IStringLocalizer<FileSelectResources>` supplies English and Persian (`fa-IR`) names and capacity feedback.
- The inherited `BluentUiComponentBase` injects `ITooltipService`; it registers a tooltip when configured and destroys it in `DisposeAsync`.
- Blazor's framework-managed InputFile interop is used; FileSelect adds no component-specific JS module or custom file-byte storage.

## 3. Behavioral and interaction audit

- `MaxFiles == 1`: the picker remains single-select; the next accepted one-file selection replaces the current collection.
- `MaxFiles <= 0`: zero capacity; the chooser is disabled and no new selection is accepted.
- `MaxFiles > 1`: acceptance requires `selectedCount + incomingCount <= MaxFiles`.
- `FileCount` is inspected before `GetMultipleFiles`; the latter is called with the complete incoming count, avoiding its insufficient-capacity exception.
- Over-capacity input is rejected atomically; the current selection remains intact and no selection/removal/`OnChange` callback is emitted for the rejected batch.
- One remaining slot switches the chooser to single selection; a full multi-file chooser stays visible but disabled. Removing a file restores capacity.
- Runtime cap reduction above one preserves already selected items and blocks additions until below the new cap. At one, the next accepted one-file selection follows the single-file replacement rule.
- UI event paths await selection/removal callbacks in deterministic order and emit one copied final snapshot after a committed mutation. The snapshot is a detached array copy, not an immutable collection.
- The legacy public synchronous `void Remove/Clear` signatures enqueue the same asynchronous notification pipeline. Callers cannot await that pipeline through those compatibility methods; UI event paths do await callbacks sequentially. Callback exceptions are not deliberately swallowed.
- File names are encoded as text and rendered with `dir="auto"`. Remove buttons are localized per file. Focus returns to the remaining list or component content after the final item is removed.
- `ShowFileInfo=false` hides selected-file rows without disabling capacity enforcement or rejection feedback. `AllowRemove=false` intentionally removes per-file remove actions.

## 4. Visual and design audit

The three editable boards on the project-owned **Bluent v3 Design System** Penpot file, Page 66, were exported and visually inspected:

- Board 1 — anatomy, public API and visual states: 96 text nodes.
- Board 2 — selection policy, callbacks, focus and ARIA: 71 text nodes.
- Board 3 — themes, RTL, responsive behavior and Fluent crosswalk: 42 text nodes.

**209 text nodes total; no text node exceeded its own text box or its board bounds.** Each board is 1440 × 1660. Title hierarchy, spacing, Light/Dark specimens, the 320px layout specimen, RTL specimen and Fluent crosswalk were reviewed. This is a design-artifact and geometry review, not pixel-diff certification or separate human designer approval.

Three copy-level corrections were made to the editable boards:
- “immutable snapshot” was changed to “copied snapshot,” accurately describing a detached array copy;
- runtime cap reduction now distinguishes the `>1` preservation case from the `==1` replacement behavior;
- the API section now calls out the inherited Bluent styling, attributes and tooltip parameters.

The boards remain visibly marked **AI REVIEWED · V3 PROPOSAL**. The audit does not convert that proposal marker into human sign-off.

### Theme contrast spot-check

The shipped default theme text/background pair used by the rejection message was checked:
- Light: `#bc2f32` on `#fdf6f6` — **5.48:1**.
- Dark: `#e37d80` on `#3f1011` — **5.81:1**.

These are the explicit source color pairs in the shipped theme CSS, not a claim about every theme, every state, or full WCAG conformance. The component uses existing shipped theme roles and no draft #418 aliases. Forced-colors uses system colors; reduced-motion overrides are present.

### Fluent 2 decision

The pinned `@fluentui/web-components@3.1.3` inventory has no dedicated FileSelect element. The chosen Bluent-specific composition—native Blazor `InputFile`, Bluent Button trigger, and styled semantic list rows—is deliberate. No one-to-one Fluent custom-element parity is claimed.

## 5. Verification evidence

### Local evidence at the implementation checkpoint

- Focused FileSelect HtmlRenderer/contract tests after the inherited API regression addition: **23/23**.
- Full Release solution build with `-warnaserror`: **0 warnings / 0 errors**. Full Release solution tests: **363/363**, no failures or skips.
- Release solution build with warnings as errors: **0 warnings / 0 errors**.
- Documentation contract: passed, 0 findings; docs tests 22/22.
- Skill contract: passed, 6 files reviewed, 0 errors.
- Component Lab source contract passed. Skill contract: 6 reviewed files, 0 errors. Markdown link check: 277 files, no broken local links. `git diff --check` passed.
- Current-source browser matrix: **4/4** — Chrome/Edge × WebAssembly/production-published InteractiveServer. Synthetic files were injected into the real Blazor InputFile pipeline; selection/replacement, aggregate overflow rejection, prior-state preservation, callbacks, removal, capacity recovery, accessible remove names, focus destination, RTL and 320px layout were checked.

### Hosted GitHub Actions on exact reviewed heads

- Original implementation commit d978c44d965df93b0718f8205ef751563eb128a3: **11/11 workflows completed successfully** after the one transient Edge / en-US Label Info artifact-upload retry.
- Audit documentation/test commit 60f88988d8420e274e2cad32bd5ef9c0cd6c54f5: exact-head GitHub Actions also completed **11/11 workflows successfully, 0 failed**. The Real Compatibility Browsers workflow reports **30/30 jobs completed/success**.
- Any later commit on this PR must receive its own exact-head workflow verification; do not carry forward a green status from a prior SHA.

## 6. Platform smoke evidence and explicit acceptance limits

### Windows 11 native picker and keyboard smoke

The FileSelect showcase was run in Edge on the Dev01 Windows 11 host. Activating the visible Choose a document button opened the actual Windows common-item Open dialog, not a simulated browser dialog.

- Windows UI Automation exposed semantic roles/names for the navigation tree, File name, Files of type, Open, Cancel and Upload from mobile controls.
- Starting from the filename field, physical Tab navigation reached Files of type → Upload from mobile → Open → Cancel. The dialog was then closed with Escape.
- A temporary 16-byte PDF-named fixture was selected by its full path in the native dialog. Edge returned the selection through the real browser InputFile path; FileSelect displayed Selection updated · 1 file., the filename and size, and a filename-specific Remove audit-sample.pdf button. Activating that button removed the row and rendered Selection cleared.
- This is a Windows 11 + Edge single-file native-picker smoke, including native dialog keyboard traversal and one real OS selection/removal round trip. It is not exhaustive native-dialog certification, native multi-file selection coverage or a claim about macOS/Linux behavior.

### Windows High Contrast Black spot-check

Windows High Contrast was enabled through the Windows system accessibility API using the High Contrast Black scheme. The Edge FileSelect showcase was visually inspected at 1500 × 950: page and component text, trigger labels/icons, status text, disabled state and the trigger focus border remained distinguishable against the high-contrast background. The original Windows setting was restored and verified after the check: HighContrast=False, flags 126. This is one Windows/Edge theme spot-check, not an all-state/all-theme or WCAG certification.

### Remaining external proof

- Spoken Narrator/NVDA/VoiceOver output remains unverified. Windows Narrator is present on the test host, but no spoken-output pass is claimed; UI Automation roles/names are supporting evidence, not a substitute for hearing and validating speech.
- Native file-picker behavior on macOS/Linux, browser variants other than the tested Edge Windows session, and native Windows multi-file selection parity remain outside this smoke test.
- The FileSelect component only selects browser file handles. Upload endpoint authorization, byte-size limits, content/type inspection, malware scanning, safe storage names and persistence belong to the consuming application/server and were not exercised here.
- Full WCAG certification and pixel-diff parity against Fluent are not claimed.
- Penpot boards remain marked AI REVIEWED · V3 PROPOSAL; separate human designer/maintainer acceptance is still outstanding.

## 7. Review decision

**Engineering/source review: pass. Design-artifact review: pass within the documented proposal scope. Hosted CI: 11/11 success on exact audit commit 60f88988d8420e274e2cad32bd5ef9c0cd6c54f5. Windows 11 native picker/keyboard and High Contrast Black smoke checks: pass within the scope above.** No blocking defect was found in the reviewed source or tested behavior.

This delegated AI audit does not turn the editable Penpot proposal into separately human-approved design. The component remains unreleased and unmerged. PR #581 can be handed to the maintainer for final platform/AT and product sign-off; Issue #444 must not be marked Done until required remaining acceptance and merge into `bluent-v3` are complete.
