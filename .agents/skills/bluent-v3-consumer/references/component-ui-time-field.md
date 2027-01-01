# Time Field — Bluent 3.0.0 consumer reference

> Contract baseline: v3.0.0 (1886403f11e4c547d9b394b0d269e743c15f3dd5).
> API tables are generated from the compiled public-contract snapshot.

## TimeField

- Package: Bluent.UI
- Namespace: Bluent.UI.Components
- CLR type: Bluent.UI.Components.TimeField`1
- Family: TimeField
- Demo route: /components/time-fields
- Consumer role: standalone-component
- Composition: No parent component is declared by the audited consumer contract.


### Generic parameters and constraints

- Parameters: TValue

### Direct parameters

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| Culture | System.Globalization.CultureInfo | parameter | No | CultureInfo.CurrentUICulture |
| ParsingErrorMessage | String | parameter | No | string.Empty |
| Seconds | Boolean | parameter | No | Not explicitly initialized in source |
### Inherited Bluent and framework parameters

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| BindValueEvent | String | parameter | No | "onchange" |
| EndAddon | Microsoft.AspNetCore.Components.RenderFragment | render-fragment | No | Not explicitly initialized in source |
| Size | Bluent.UI.Components.FieldSize | parameter | No | FieldSize.Medium |
| StartAddon | Microsoft.AspNetCore.Components.RenderFragment | render-fragment | No | Not explicitly initialized in source |
| Class | String | parameter | No | Not explicitly initialized in source |
| Style | String | parameter | No | Not explicitly initialized in source |
| Value | TValue | parameter | No | Not explicitly initialized in source |
| ValueChanged | Microsoft.AspNetCore.Components.EventCallback<TValue> | event-callback | No | Not explicitly initialized in source |
| ValueExpression | System.Linq.Expressions.Expression<System.Func<TValue>> | parameter | No | Not explicitly initialized in source |
### Cascading parameters (not consumer-settable)

None recorded in the compiled contract.

### Enum members

#### Bluent.UI.Components.FieldSize

Small, Medium, Large

### Defaults and content slots

Defaults shown in the API tables are source declaration initializers. When no initializer is shown, the default is not inferred. RenderFragment parameters are Razor content slots; cascading parameters are supplied by the owning parent and are not consumer-settable.

# Curated consumer guidance

### Blazor InputBase binding

This component inherits Value, ValueChanged and ValueExpression from Microsoft.AspNetCore.Components.Forms.InputBase<TValue>. Use @bind-Value for standard two-way binding. EditContext is supplied by EditForm and is not set directly. See [Blazor InputBase binding](foundations-blazor-input-base.md).

## Purpose and design decision

TimeField<TValue> is a typed, masked **native text field** for entering a clock time, a time on an existing calendar date, or an elapsed duration. It does not open a calendar/time-picker popup and does not add an AM/PM control. The browser remains responsible for ordinary textbox caret, selection, editing and keyboard behavior.

- Anatomy / sizes / states: e9bc1d7c-fd28-80dc-8009-038ef9c7fa2b
- Value semantics / input contract: e9bc1d7c-fd28-80dc-8009-038efe116d5e
- Accessibility / locale / responsive / themes: e9bc1d7c-fd28-80dc-8009-038f037b1110

The component intentionally stays close to the existing Bluent masked Field primitive and shared Fluent-aligned Field shell. No custom popup, clock glyph, global CSS token, JavaScript dependency or new size enum is introduced. Fluent 2's TimePicker is not treated as an implemented upstream contract; the task uses the standard Field/text-entry pattern rather than inventing picker behavior.
## Generic value types

The underlying TValue must be one of the following. Nullable forms are supported.

| Binding type | Meaning | Empty input |
| --- | --- | --- |
| TimeOnly | Clock time without date or time zone | Invalid |
| TimeOnly? | Optional clock time | null |
| DateTime | Clock time on an existing calendar date | Invalid |
| DateTime? | Optional date/time | null; first entered time uses today's date with DateTimeKind.Unspecified |
| TimeSpan | Elapsed duration | Invalid |
| TimeSpan? | Optional elapsed duration | null |

Other generic types throw InvalidOperationException.

Choose the type based on domain meaning, not presentation:

- Use TimeOnly for opening hours, appointment time or another wall-clock value.
- Use DateTime when the bound date is meaningful and must be retained while editing its clock portion.
- Use TimeSpan for elapsed duration, including values longer than 24 hours and negative offsets.

A DateTime edit replaces hour, minute and (when enabled) second while preserving year, month, day and DateTime.Kind. It does not perform time-zone conversion. When a nullable DateTime? starts as null, the first valid clock entry uses the current local calendar date but an unspecified Kind; initialize the model explicitly when another date/Kind is required.
## Usage

Use an explicit TValue in generic component examples so the bound value type is unambiguous in the markup:

    <TimeField TValue="TimeOnly?"
               @bind-Value="Model.StartTime" />

    <TimeField TValue="TimeOnly"
               @bind-Value="Model.Departure"
               Seconds />

    <TimeField TValue="DateTime"
               @bind-Value="Model.ScheduledAt"
               Seconds />

    <TimeField TValue="TimeSpan"
               @bind-Value="Model.Elapsed"
               Seconds />

    <TimeField TValue="TimeOnly?"
               @bind-Value="Model.StartTime"
               BindValueEvent="oninput" />

Compose the native field with the shared addon slots:

    <TimeField TValue="TimeOnly?"
               @bind-Value="Model.StartTime">
        <StartAddon><span aria-hidden="true">UTC</span></StartAddon>
        <EndAddon><span aria-hidden="true">24h</span></EndAddon>
    </TimeField>

Associate a visible label and readable help/error text with the native input. For an EditForm, include both the help element ID and the ValidationMessage element ID in aria-describedby so assistive technology announces the actual validation message when the field becomes invalid:

    <TimeField TValue="TimeOnly?"
               @bind-Value="Model.StartTime"
               id="start-time"
               aria-describedby="start-time-help start-time-error" />
    <p id="start-time-help">Enter a 24-hour clock time.</p>
    <ValidationMessage For="@(() => Model.StartTime)" id="start-time-error" />

The consumer owns this relationship; TimeField exposes the authoritative invalid state but does not generate or own the consumer's help/error content.
## Styling, themes, direction and accessibility

- TimeField composes the existing MaskedField and shared bui-field shell.
- It inherits the shared FieldSize contract: Small, Medium and Large. No TimeField-specific dimensions or global token aliases are introduced.
- StartAddon and EndAddon remain sibling content around the native input.
- The text segment is explicitly LTR (dir="ltr") so numeric time characters and separators remain in stable order. The surrounding host and labels can remain RTL.
- The interactive control remains a native input type="text"; there is no custom spinbutton, combobox, dialog, listbox or focus trap.
- Standard browser textbox editing and keyboard behavior apply. Consumer code provides the accessible name and associates visible help and validation messages.
- disabled, required, readonly, aria-label, aria-describedby, title and other unmatched HTML attributes are forwarded to the input.
- Dark theme, host RTL and viewport reflow rely on existing shared Field styles and the host's layout; the component does not add a separate theme implementation.
- No manual TimeField JavaScript or static asset is required.
## Migration notes from 2.x

The public generic types and parameter names are retained, but formatting and parsing details are intentionally more explicit in v3:

- Clock output is canonical and zero-padded (HH:mm / HH:mm:ss) instead of unpadded H:m output.
- Clock-time formatting now follows the supplied Culture's time separator as well as Culture-aware parsing.
- TimeSpan formatting consistently preserves negative signs and uses a day prefix for durations of at least one day.
- DateTime editing preserves the original DateTime.Kind instead of reconstructing the value with an unspecified Kind.
- The inherited BindValueEvent selector now reaches the internal masked input; both onchange and oninput are supported.
- Invalid clock and duration ranges are rejected instead of being inferred from a permissive conversion alone.
