# FileSelect (v3) — #444

> **Development-only component.** Issue #444 is in progress on `v3/issue-444-fileselect`, targeting `bluent-v3`. This is not a released public package. The existing [2.x FileSelect reference](../../components/file-select.md) remains authoritative for released consumers.

## Purpose and boundary

`FileSelect` provides browser-native file selection and a managed list of selected browser files. It composes Bluent's `Button`, `Icon`, and file-type assets with Blazor's native `InputFile`.

It does **not** upload, persist, parse, scan, authorize, or validate file contents. `Accept` is passed to the browser/operating-system chooser as a user-experience hint. The receiving application must independently enforce authentication/authorization, allowed types, content inspection, size limits, safe filenames, storage and malware-scanning policy.

## Public surface (verified against source)

- Assembly/package: `Bluent.UI`
- Namespace: `Bluent.UI.Components`
- Component: `FileSelect`
- Selected model: `Bluent.UI.Components.FileSelectComponent.SelectedFile`, a record wrapping `IBrowserFile`.


### Inherited Bluent base surface

FileSelect also inherits public members from `BluentUiComponentBase` / `BluentComponentBase`:

| Member | Type / default | Meaning |
| --- | --- | --- |
| `Class` | `string?`, `null` | Additional component CSS class. |
| `Style` | `string?`, `null` | Inline style string. |
| `AdditionalAttributes` | `Dictionary<string, object>?`, `null` | Captures unmatched HTML attributes and forwards them to the component root. |
| `Id` | `string` | Uses the supplied `id` attribute or generates an identifier. |
| `Tooltip` and `TooltipContent` | `string?` / `RenderFragment?`, `null` | Optional inherited tooltip text or content. |
| `TooltipPlacement` | `Placement`, `Top` | Placement of the inherited tooltip. |
| `TooltipAppearance` | `PopoverAppearance`, `Default` | Appearance of the inherited tooltip. |
| `DisplayTooltipArrow` | `bool`, `false` | Whether the inherited tooltip displays its arrow. |

The inherited public methods `SetStateHasChanged()` and `DisposeAsync()` are also available. `DisposeAsync()` performs the inherited tooltip-service cleanup when a tooltip is configured.


### Parameters

| Parameter | Type | Default | Meaning |
| --- | --- | --- | --- |
| `Text` | `string?` | `null` | Visible trigger label. An accessible fallback name is localized when it is omitted. |
| `Icon` | `IconDefinition?` | `null` | Optional trigger icon. |
| `Accept` | `string?` | `null` | Native chooser hint forwarded to `InputFile`; not a security check. |
| `MaxFiles` | `int` | `1` | Aggregate selection capacity. `1` is single-file replacement; values greater than one enable multi-file selection. Values less than or equal to zero provide no capacity. |
| `ShowFileInfo` | `bool` | `true` | Shows or hides selected-file metadata rows. Hiding rows does not disable selection limits or rejection feedback. |
| `AllowRemove` | `bool` | `true` | Shows or hides the per-file remove action. |
| `Disabled` | `bool` | `false` | Prevents opening the chooser. |
| `Appearance` | `ButtonAppearance` | `Default` | Appearance forwarded to the trigger `Button`. |
| `Shape` | `ButtonShape` | `Rounded` | Shape forwarded to the trigger `Button`. |

### Callbacks and public methods

| Member | Signature | Contract |
| --- | --- | --- |
| `OnChange` | `EventCallback<IEnumerable<SelectedFile>>` | One final snapshot after a committed selection mutation. The snapshot is a copy, not the component's mutable list. |
| `OnFileSelected` | `EventCallback<SelectedFile>` | Awaited once for each newly accepted file, in input order. |
| `OnFileRemoved` | `EventCallback<SelectedFile>` | Awaited for each removed file, in prior list order. |
| `Remove` | `void Remove(SelectedFile file)` | Public compatibility method; queues the same removal and notification pipeline as the UI action. |
| `Clear` | `void Clear()` | Public compatibility method; queues removal callbacks for all current files and one empty snapshot. |
| `GetIcon` | `static IconDefinition GetIcon(string fileExtension)` | Returns the existing extension-to-file-icon mapping; extension matching is case-insensitive. |

The component intentionally does not introduce `Value`, `ValueChanged`, `@bind-Value`, an `InputBase` contract, upload progress or a custom drop zone.

## Selection behavior

### Single mode (`MaxFiles = 1`)

A valid new file replaces the current file. Existing removal callbacks run first, then the new selection callback, then one `OnChange` snapshot containing the new file. Selecting more than one file in the same event is rejected without changing the previous selection.

### Multiple mode (`MaxFiles > 1`)

The limit applies to the complete selected collection across multiple picker openings. The component checks `InputFileChangeEventArgs.FileCount` before calling `GetMultipleFiles`; it never passes an insufficient capacity to that API.

The full incoming batch is accepted only when:

```text
selectedCount + incomingCount <= MaxFiles
```

If the batch exceeds the remaining capacity, the whole batch is rejected, the existing selection is preserved, and a localized accessible alert is rendered. It is never silently truncated or partially accepted. The trigger allows multiple files only when more than one slot remains; with exactly one slot remaining it opens in single-file mode.

A full multi-file collection disables the picker trigger. Removing a file frees one slot. If MaxFiles is reduced at runtime to a value greater than one but below the existing selected count, existing files are preserved and further additions remain blocked until the current count is below the new limit. If the limit is reduced to one, the single-file replacement contract still applies: the next accepted one-file selection replaces the prior collection.

### Zero and negative limits

`MaxFiles <= 0` is treated as zero capacity. The trigger and native input are disabled. No selection is accepted.

### Notification order

| Operation | Callback order |
| --- | --- |
| Accept multiple files | `OnFileSelected` once per accepted item (input order), then `OnChange` once with the final snapshot. |
| Replace one file | `OnFileRemoved` for prior item(s), then `OnFileSelected`, then `OnChange` with the new one-file snapshot. |
| Remove one file | Update internal state, `OnFileRemoved`, then `OnChange` with the remaining snapshot. |
| Clear | `OnFileRemoved` for every prior file (list order), then one `OnChange` with an empty snapshot. |
| Reject a batch or cancel the chooser | No file callbacks and no `OnChange`. A rejected batch only updates the localized capacity alert. |

Callbacks in selection and UI removal event paths are awaited sequentially. The compatibility methods `Remove(SelectedFile)` and `Clear()` retain their synchronous `void` signatures and enqueue that same asynchronous pipeline; callers cannot await completion through those methods. Callback exceptions are not intentionally swallowed.

## Accessibility and internationalization

- The visible trigger is a native Bluent `Button`, so its normal Enter/Space activation and disabled semantics are retained.
- The actual `InputFile` is programmatically activated and excluded from the duplicate keyboard tab sequence.
- The file collection has a localized accessible group/list name. Filenames use `dir="auto"` and are rendered as encoded text.
- Each remove action has a localized accessible name and title containing that specific filename (for example, “Remove contract.pdf” or “حذف contract.pdf”).
- The file-list region is programmatically focusable. After removing a file, focus returns to the remaining list; after the last removal, it returns to the component content region.
- Capacity rejection uses a localized `role="alert"` message. English and Persian (`fa-IR`) resources are included.
- Logical CSS properties support RTL and narrow layouts; long filenames can wrap. Forced-colors and reduced-motion overrides are provided.

These source and HtmlRenderer checks do not, by themselves, certify native Windows Contrast Themes, browser/OS file-chooser parity, spoken screen-reader output, or comprehensive WCAG conformance. Those require separate browser, operating-system and assistive-technology evidence.

## Usage

```razor
@using Bluent.UI.Components
@using Bluent.UI.Components.FileSelectComponent

<FileSelect Text="Add attachments"
            Accept=".pdf,.png"
            MaxFiles="3"
            OnChange="HandleChanged"
            OnFileSelected="HandleSelected"
            OnFileRemoved="HandleRemoved" />
```

```csharp
private Task HandleChanged(IEnumerable<SelectedFile> files)
{
    // Copy the selected browser-file metadata/handles for this UI state.
    _selectedFiles = files.ToArray();
    return Task.CompletedTask;
}
```

Use the `IBrowserFile` handle from `SelectedFile.File` when the application is ready to read or upload the file. Apply a server-side size limit when opening its stream, and treat all browser-supplied names, extensions and content types as untrusted.

## Source map

- Component: `src/Bluent.UI/Components/FileSelectComponent/`
- Styles: `src/Bluent.UI/Styles/Components/_file-select.scss`
- Demo: `src/Bluent.UI.Demo.Pages/Pages/Components/FileSelects.razor`, route `/components/file-selects`
- Contract/render tests: `tests/RegexSampleGeneratorTest/FileSelectContractTests.cs`
- Editable design and API crosswalk: [FileSelect design contract](../design/FILESELECT-DESIGN-AND-API-CONTRACT.md)

## Status and evidence

Current implementation is on `v3/issue-444-fileselect`. The following local checks have passed at the time of this record:

- `Bluent.UI` Release build: zero warnings and zero errors.
- `Bluent.UI.Demo.Pages` Release build with `-warnaserror`: zero warnings and zero errors.
- Focused FileSelect contract/render tests: **23/23**, including inherited base API/root-attribute regression coverage and fa-IR resource lookup (HTML-decoded renderer output).

The editable design proposal is recorded on page 66 of the project-owned Penpot file. The three boards received a delegated technical/design-artifact audit on 2026-12-01 (209 text nodes; no text-box or board-bound overflow); they remain marked AI REVIEWED · V3 PROPOSAL and are not represented as separate human designer approval. See the linked design contract and [audit report](../quality/evidence/BLUENT-FILESELECT-REVIEW-2026-12-01.md) for exact IDs and review boundaries. The current Component Lab source/probe was rerun on **Chrome and Edge × WebAssembly and Production-published InteractiveServer (4/4 cells)**. In each cell, real hydrated Blazor InputFile components received deterministic synthetic files through Chromium CDP; the probe verified single-file replacement, multiple selection, aggregate-cap overflow rejection after removal, preservation of the prior selection, no callbacks for a rejected batch, acceptance into the remaining slot, selected/removed callback counts, focus destination, per-file accessible remove names, RTL, 320px layout and no HTTP/JavaScript runtime signals. Production Server cells completed a real SignalR/WebSocket handshake. This is browser-driven synthetic-file evidence, **not** opening the user native OS file picker, native Windows Contrast Themes, spoken screen-reader acceptance, or endpoint upload-security validation. The local audit follow-up Release solution build completed with **0 warnings / 0 errors** and full solution tests passed **363/363**; focused FileSelect tests passed **23/23**. Documentation contract passed with 0 findings, Skill contract reviewed 6 files with 0 errors, and Markdown links were checked in 277 files. Hosted GitHub Actions on the original implementation source commit completed 11/11 workflows successfully; the audit follow-up commit requires its own exact-head CI run. Native OS picker parity, native Windows Contrast Themes, spoken Narrator/NVDA/VoiceOver output, consuming-endpoint upload security and separate maintainer/platform acceptance remain open gates; the component is unreleased and PR #581 is not merged.
