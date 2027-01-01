# Date Field — Bluent 3.0.0 consumer reference

> Contract baseline: v3.0.0 (1886403f11e4c547d9b394b0d269e743c15f3dd5).
> API tables are generated from the compiled public-contract snapshot.

## DateField

- Package: Bluent.UI
- Namespace: Bluent.UI.Components
- CLR type: Bluent.UI.Components.DateField`1
- Family: DateField
- Demo route: /components/date-fields
- Consumer role: standalone-component
- Composition: No parent component is declared by the audited consumer contract.


### Generic parameters and constraints

- Parameters: TValue

### Direct parameters

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| Culture | System.Globalization.CultureInfo | parameter | No | CultureInfo.CurrentUICulture |
| DateClass | System.Func`2<System.DateTime,String> | parameter | No | Not explicitly initialized in source |
| DisplayCalendar | Boolean | parameter | No | true |
| Max | System.Nullable`1<System.DateTime> | parameter | No | Not explicitly initialized in source |
| Min | System.Nullable`1<System.DateTime> | parameter | No | Not explicitly initialized in source |
| Mode | Bluent.UI.Components.CalendarMode | parameter | No | CalendarMode.DaySelect |
| ParsingErrorMessage | String | parameter | No | string.Empty |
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

#### Bluent.UI.Components.CalendarMode

DaySelect, MonthSelect, YearSelect

#### Bluent.UI.Components.FieldSize

Small, Medium, Large

### Defaults and content slots

Defaults shown in the API tables are source declaration initializers. When no initializer is shown, the default is not inferred. RenderFragment parameters are Razor content slots; cascading parameters are supplied by the owning parent and are not consumer-settable.

# Curated consumer guidance

### Blazor InputBase binding

This component inherits Value, ValueChanged and ValueExpression from Microsoft.AspNetCore.Components.Forms.InputBase<TValue>. Use @bind-Value for standard two-way binding. EditContext is supplied by EditForm and is not set directly. See [Blazor InputBase binding](foundations-blazor-input-base.md).

## Value format and range behavior

The input presents year first: `yyyy/MM/dd`, `yyyy/MM` or `yyyy`, depending on mode. The slash format token uses the active culture's date separator; the order remains year/month/day. The text input is explicitly left-to-right so numeric segments remain ordered in an RTL page.

Bounds apply to manual parsing and calendar selection. A month or year is valid when some date within that period intersects the inclusive bounds; selecting a partial period resolves to its first valid date. Calendar days outside the range are disabled, and periods with no valid dates are disabled. Reversed bounds throw `ArgumentException`.
## Calendar and picker interaction

The picker is a non-modal Popover dialog anchored bottom-start without an arrow; the shared Popover flips and shifts within viewport bounds, and the surface scrolls vertically when space is constrained. Its accessible name references a visually hidden current-view heading with `aria-live="polite"`; the heading follows the displayed month/year or year range. The month view uses a native table with `role="grid"`. Day buttons expose explicit `aria-pressed="true|false"`, and one eligible day is in the tab sequence.

The implementation opens focus inside the calendar, supports arrow-key day movement, closes on Escape and returns focus to the trigger. Tab exits naturally; the popup does not trap focus. The four-cell browser matrix covers these behaviors and pointer selection in both DateTime and DateOnly fields. The DateField MonthSelect and YearSelect grids each render 12 options in three columns; ArrowUp/ArrowDown move by three options. The shared standalone Calendar retains its four-column step.
