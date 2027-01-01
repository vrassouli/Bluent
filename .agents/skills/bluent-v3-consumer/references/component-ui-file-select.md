# File Select — Bluent 3.0.0 consumer reference

> Contract baseline: v3.0.0 (1886403f11e4c547d9b394b0d269e743c15f3dd5).
> API tables are generated from the compiled public-contract snapshot.

## FileSelect

- Package: Bluent.UI
- Namespace: Bluent.UI.Components
- CLR type: Bluent.UI.Components.FileSelect
- Family: FileSelect
- Demo route: /components/file-selects
- Consumer role: standalone-component
- Composition: No parent component is declared by the audited consumer contract.

### Direct parameters

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| Accept | String | parameter | No | Not explicitly initialized in source |
| AllowRemove | Boolean | parameter | No | true |
| Appearance | Bluent.UI.Components.ButtonAppearance | parameter | No | ButtonAppearance.Default |
| Disabled | Boolean | parameter | No | Not explicitly initialized in source |
| Icon | System.Nullable`1<Bluent.UI.Icons.IconDefinition> | parameter | No | Not explicitly initialized in source |
| MaxFiles | Int32 | parameter | No | 1 |
| OnChange | Microsoft.AspNetCore.Components.EventCallback`1<System.Collections.Generic.IEnumerable`1<Bluent.UI.Components.FileSelectComponent.SelectedFile>> | event-callback | No | Not explicitly initialized in source |
| OnFileRemoved | Microsoft.AspNetCore.Components.EventCallback`1<Bluent.UI.Components.FileSelectComponent.SelectedFile> | event-callback | No | Not explicitly initialized in source |
| OnFileSelected | Microsoft.AspNetCore.Components.EventCallback`1<Bluent.UI.Components.FileSelectComponent.SelectedFile> | event-callback | No | Not explicitly initialized in source |
| Shape | Bluent.UI.Components.ButtonShape | parameter | No | ButtonShape.Rounded |
| ShowFileInfo | Boolean | parameter | No | true |
| Text | String | parameter | No | Not explicitly initialized in source |
### Inherited Bluent and framework parameters

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| DisplayTooltipArrow | Boolean | parameter | No | Not explicitly initialized in source |
| Tooltip | String | parameter | No | Not explicitly initialized in source |
| TooltipAppearance | Bluent.UI.Components.PopoverAppearance | parameter | No | PopoverAppearance.Default |
| TooltipContent | Microsoft.AspNetCore.Components.RenderFragment | render-fragment | No | Not explicitly initialized in source |
| TooltipPlacement | Bluent.UI.Components.Placement | parameter | No | Placement.Top |
| AdditionalAttributes | System.Collections.Generic.Dictionary`2<String,Object> | parameter | No | Not explicitly initialized in source |
| Class | String | parameter | No | Not explicitly initialized in source |
| Style | String | parameter | No | Not explicitly initialized in source |
### Cascading parameters (not consumer-settable)

None recorded in the compiled contract.
### Declared public CLR methods

These are public CLR declarations, not automatically supported consumer operations. Call only methods documented as consumer-callable.

- Clear():Void | generic=0
- GetClasses():System.Collections.Generic.IEnumerable`1<String> | generic=0
- GetIcon(String):Bluent.UI.Icons.IconDefinition | generic=0
- Remove(Bluent.UI.Components.FileSelectComponent.SelectedFile):Void | generic=0

### Referenced public types

Use only the exact enum members listed in the Enum members section and the enum catalog; do not infer missing members.

- Bluent.UI.Components.ButtonAppearance
- Bluent.UI.Components.ButtonShape


### Enum members

#### Bluent.UI.Components.ButtonAppearance

Default, Primary, Danger, Outline, Subtle, Transparent

#### Bluent.UI.Components.ButtonShape

Rounded, Circular, Square

#### Bluent.UI.Components.PopoverAppearance

Default, Brand, Inverted

#### Bluent.UI.Components.Placement

Top, Bottom, Left, Right, TopStart, TopEnd, RightStart, RightEnd, BottomStart, BottomEnd, LeftStart, LeftEnd

### Defaults and content slots

Defaults shown in the API tables are source declaration initializers. When no initializer is shown, the default is not inferred. RenderFragment parameters are Razor content slots; cascading parameters are supplied by the owning parent and are not consumer-settable.

# Curated consumer guidance

## Purpose and boundary

`FileSelect` provides browser-native file selection and a managed list of selected browser files. It composes Bluent's `Button`, `Icon`, and file-type assets with Blazor's native `InputFile`.

It does **not** upload, persist, parse, scan, authorize, or validate file contents. `Accept` is passed to the browser/operating-system chooser as a user-experience hint. The receiving application must independently enforce authentication/authorization, allowed types, content inspection, size limits, safe filenames, storage and malware-scanning policy.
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
