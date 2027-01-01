# Calendar — Bluent 3.0.0 consumer reference

> Contract baseline: v3.0.0 (1886403f11e4c547d9b394b0d269e743c15f3dd5).
> API tables are generated from the compiled public-contract snapshot.

## Calendar

- Package: Bluent.UI
- Namespace: Bluent.UI.Components
- CLR type: Bluent.UI.Components.Calendar`1
- Family: Calendar
- Demo route: /components/calendars
- Consumer role: standalone-component
- Composition: No parent component is declared by the audited consumer contract.


### Generic parameters and constraints

- Parameters: TValue

### Direct parameters

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| Culture | System.Globalization.CultureInfo | parameter | No | Not explicitly initialized in source |
| DateClass | System.Func`2<System.DateOnly,String> | parameter | No | Not explicitly initialized in source |
| Max | System.Nullable`1<System.DateTime> | parameter | No | Not explicitly initialized in source |
| Min | System.Nullable`1<System.DateTime> | parameter | No | Not explicitly initialized in source |
| Mode | Bluent.UI.Components.CalendarMode | parameter | No | Not explicitly initialized in source |
| MonthChanged | Microsoft.AspNetCore.Components.EventCallback`1<System.DateOnly> | event-callback | No | Not explicitly initialized in source |
| SelectedDate | !0 | parameter | No | Not explicitly initialized in source |
| SelectedDateChanged | Microsoft.AspNetCore.Components.EventCallback`1<!0> | event-callback | No | Not explicitly initialized in source |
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

| Name | CLR type | Kind | EditorRequired | Default |
|---|---|---|---:|---|
| Popover | Bluent.UI.Components.Popover | cascading-parameter | No | Not explicitly initialized in source |
### Declared public CLR methods

These are public CLR declarations, not automatically supported consumer operations. Call only methods documented as consumer-callable.

- GetClasses():System.Collections.Generic.IEnumerable`1<String> | generic=0

### Referenced public types

Use only the exact enum members listed in the Enum members section and the enum catalog; do not infer missing members.

- Bluent.UI.Components.CalendarMode
- Bluent.UI.Components.Popover


### Enum members

#### Bluent.UI.Components.CalendarMode

DaySelect, MonthSelect, YearSelect

#### Bluent.UI.Components.PopoverAppearance

Default, Brand, Inverted

#### Bluent.UI.Components.Placement

Top, Bottom, Left, Right, TopStart, TopEnd, RightStart, RightEnd, BottomStart, BottomEnd, LeftStart, LeftEnd

### Defaults and content slots

Defaults shown in the API tables are source declaration initializers. When no initializer is shown, the default is not inferred. RenderFragment parameters are Razor content slots; cascading parameters are supplied by the owning parent and are not consumer-settable.

# Curated consumer guidance

## Purpose and ownership

Calendar<TValue> is a culture-aware date-selection surface supporting day, month and year selection, inclusive date bounds, parent-owned selection and a date-class hook. It is not an appointment/event agenda, scheduler, availability feed or data grid.

- Calendar owns the current view, focusable grid item, date/month/year choices and selection callbacks.
- The parent owns the bound SelectedDate value and any persistence or data retrieval.
- MonthChanged reports an actual active-month change using a DateOnly value inside that view month; the value is not guaranteed to be the month's first day. It does not fetch data.
- When hosted by DateField, the shared Popover owns popup placement, dismissal and trigger focus restoration. Calendar retains the internal date-grid and DateField tab-exit behavior.
- Calendar has no provider, event collection, virtualization, loading, empty, network or error surface. Adding these requires a separate product/API decision.
## Usage

~~~razor
@using Bluent.UI.Components
@using System.Globalization

<Calendar TValue="DateTime?"
          SelectedDate="@_selectedDate"
          SelectedDateChanged="OnSelectedDateChanged"
          MonthChanged="OnMonthChanged"
          Culture="@_culture"
          Min="@_minimum"
          Max="@_maximum"
          DateClass="GetDateClass" />

@code {
    private CultureInfo _culture = CultureInfo.GetCultureInfo("en-US");
    private DateTime? _selectedDate = DateTime.Today;
    private readonly DateTime _minimum = new(2026, 1, 1);
    private readonly DateTime _maximum = new(2026, 12, 31);

    private Task OnSelectedDateChanged(DateTime? value)
    {
        _selectedDate = value;
        return Task.CompletedTask;
    }

    private Task OnMonthChanged(DateOnly visibleMonthDate)
        => Task.CompletedTask;

    private string? GetDateClass(DateOnly date)
        => date.DayOfWeek == DayOfWeek.Friday ? "calendar-friday" : null;
}
~~~

For a date-only model use Calendar<DateOnly?> with DateOnly? binding. The showcase at /components/calendars is the runnable, source-backed demonstration.
## Selection, bounds and callback order

- Min and Max are inclusive date boundaries. If Min.Date > Max.Date, parameter validation throws ArgumentException.
- Dates outside the active calendar's supported range or the Min/Max interval are disabled. Month/year choices are disabled when their period contains no selectable date.
- Same-month view updates do not emit duplicate MonthChanged notifications.
- A parent parameter update that changes the view month awaits one MonthChanged callback from the parameter lifecycle.
- Month/year mode commits a valid date in the chosen period; the current selected date is retained when it remains selectable in that period, otherwise the first selectable date is used.
- Callbacks are awaited sequentially. The parent remains responsible for its own data/state consistency during pending callbacks.
## Semantics, keyboard and focus

### Day view

The day picker exposes a native table with role=grid, rows, weekday column headers and date gridcells. Selected state belongs to the selected gridcell (aria-selected=true); non-selected cells omit aria-selected. Date buttons remain native buttons and do not use aria-pressed. Today is exposed with aria-current=date. Weekday headers provide the full localized name with abbr/title while rendering the culture's shortest name.

The grid uses one roving Tab stop. Arrow keys move by one day or one week; Home/End move to the first/last day of the culture's week; PageUp/PageDown move by a month, or by a year with Shift. Horizontal movement follows visual direction for RTL cultures. Navigation respects Min/Max and the active calendar's supported range. Selecting a date does not trap Tab.

### Month and year views

Month/year choices use a named role=group with native buttons, aria-pressed for the current option, accessible names and roving tabindex. Arrow keys move in the selection grid, Home/End move to a relevant boundary, and RTL reverses horizontal visual movement. Standalone Calendar uses four columns; DateField composition retains its three-column month/year selection layout.

### Focus ownership and lifecycle

Standalone Calendar does not create its own popup or focus trap. In DateField composition, Popover owns dismissal and trigger focus restoration; Calendar's DateField-specific observer closes the popup on natural Tab exit. The existing JS observer/module and .NET object reference are disposed through IAsyncDisposable. The day-selection focus helper is internal and does not add a consumer API.
## Styling, direction and themes

The standalone surface uses existing Bluent component/theme roles and local Calendar selectors. The implementation uses logical layout properties, explicit :focus-visible treatment, a dark-theme focus fallback, forced-colors system colors and reduced-motion handling. It adds no global token, public density/size property or font/icon asset. The page showcase has separate responsive CSS and does not change the component's public styling contract.

Culture drives calendar arithmetic and RTL direction; the surrounding host remains responsible for setting the intended culture. The demo includes en-US, fa-IR and he-IL, including a 13-month Hebrew leap-year case in renderer coverage.
