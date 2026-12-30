# Calendar — v3 component reference (#478)

> Integrated into bluent-v3 via [PR #641](https://github.com/vrassouli/Bluent/pull/641) on 2026-12-13; Issue #478 is Closed and Project #5 is Done. The v3 component remains unreleased. See the [acceptance review](../quality/reviews/issue-478.md) and [retained evidence](../quality/evidence/issue-478/README.md). The existing [2.x Calendar reference](../../components/calendar.md) remains authoritative for released consumers.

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

## Public source contract

Namespace: Bluent.UI.Components. Calendar<TValue> declares the following direct parameters. #478 does not change this parameter set.

| Parameter | Type | Contract |
|---|---|---|
| SelectedDate | TValue | Parent-supplied selection; application persistence remains parent-owned. |
| SelectedDateChanged | EventCallback<TValue> | Awaited when a selection is committed. |
| MonthChanged | EventCallback<DateOnly> | Awaited on an actual view-month transition and on a parent parameter update that changes the view month. |
| Culture | CultureInfo | Defaults to CultureInfo.CurrentUICulture; its calendar owns date arithmetic. Culture-specific names and week order are used, with an explicit fa-IR PersianCalendar localization override for stable Persian-script Jalali labels. |
| Mode | CalendarMode | Defaults to DaySelect; accepts DaySelect, MonthSelect and YearSelect. |
| DateClass | Func<DateOnly, string>? | Optional CSS class hook for an individual date. |
| Min | DateTime? | Inclusive lower date bound; time-of-day is ignored. |
| Max | DateTime? | Inclusive upper date bound; time-of-day is ignored. |

Supported value shapes are DateTime, DateTime?, DateOnly and DateOnly?. The selected value is normalized to its date portion. Nullable forms can represent an empty selection; non-nullable values cannot.

The component also receives Popover as a cascading parameter when composed inside DateField. Common Id, Class, Style, AdditionalAttributes and Tooltip members are inherited from BluentUiComponentBase. IAsyncDisposable is explicitly implemented for internal lifecycle cleanup; #478 adds no public method, enum member, parameter, callback, DI service, package or asset.

### CalendarMode

| Value | View |
|---|---|
| DaySelect | Seven-column weekday/day grid. |
| MonthSelect | Month choices for the active calendar year; 13-month calendars render all 13 months. |
| YearSelect | A bounded range of up to 12 year choices, with previous/next range navigation. |

## Selection, bounds and callback order

- Min and Max are inclusive date boundaries. If Min.Date > Max.Date, parameter validation throws ArgumentException.
- Dates outside the active calendar's supported range or the Min/Max interval are disabled. Month/year choices are disabled when their period contains no selectable date.
- Selecting an adjacent-month date first changes ViewDate and awaits MonthChanged; only after that callback completes does Calendar commit SelectedDate and await SelectedDateChanged.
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

## Persian/Jalali localization (#666)

When Culture uses the PersianCalendar and a Persian (fa) language culture, Calendar uses explicit Jalali keys mirrored in CalendarResources.fa-IR.resx and the neutral CalendarResources.resx fallback for the twelve Jalali month names, full weekday names, and compact weekday glyphs. The neutral fallback keeps the labels available in WebAssembly when an explicitly supplied fa-IR CultureInfo does not trigger satellite-resource loading. The visible week is Saturday-first for this combination. Full weekday names remain available through the column-header title and abbr attributes; day buttons also receive an explicit Persian-script accessible date label.

The override is intentionally limited to Persian language cultures using PersianCalendar. For en-US, he-IL, and other cultures/calendars, month names, weekday names, compact names, first-day ordering, and full date labels continue to come from the supplied Culture.DateTimeFormat.

The active Culture.DateTimeFormat.Calendar remains the sole owner of date arithmetic, month/year transitions, leap-year behavior, day counts, selection values, and inclusive Min/Max evaluation. This localization fix adds no public parameter, enum, event, service, date conversion, or migration requirement.
## Showcase and source locations

- Showcase: /components/calendars
- Demo: src/Bluent.UI.Demo.Pages/Pages/Components/Calendars.razor
- Demo styles: src/Bluent.UI.Demo.Pages/Pages/Components/Calendars.razor.css
- Component markup: src/Bluent.UI/Components/CalendarComponent/Calendar.razor
- Component behavior: src/Bluent.UI/Components/CalendarComponent/Calendar.razor.cs
- Mode enum: src/Bluent.UI/Components/CalendarComponent/CalendarMode.cs
- Styles: src/Bluent.UI/Styles/Components/_calendar.scss
- Browser focus helper: src/Bluent.UI/wwwroot/bluent.ui.calendar.js
- Focused renderer suite: tests/RegexSampleGeneratorTest/DateFieldCalendarRenderSemanticsTests.cs
- Adjacent-month runtime fixture: src/Bluent.UI.Demo.Pages/Pages/Components/CalendarAdjacentSelectionProbe.razor
- Production InteractiveServer host: src/Bluent.UI.Demo.SSR/Components/Pages/CalendarAdjacentSelectionInteractiveServerProbe.razor
- Evidence: ../quality/evidence/issue-478/README.md
- Design/API contract: ../design/CALENDAR-DESIGN-AND-API-CONTRACT.md

## Acceptance boundaries

Renderer coverage verifies the visible month grid remains bounded to 28–42 cells (four to six seven-day rows), with no unbounded event data collection. The focused Calendar/DateField renderer suite passes 10/10 and the Release solution suite passes 650/650; the Release build has 0 warnings/errors. Local Chrome/Edge × WebAssembly/production InteractiveServer adjacent-month callback/focus probes pass 54/54. The previous hosted-verified PR head `7787f0b95def0a374c56658d555492cb466cb202` passed 64 checks with one unrelated DataPager skip and zero failures; see PR #641 for the exact current-head CI state. Browser/DOM evidence does not establish native Windows Contrast Themes, spoken Narrator/NVDA/VoiceOver output or full WCAG conformance. See the evidence README for exact results and limits.

The current 2.x documentation and released package remain authoritative until a v3 PR is accepted and merged into bluent-v3, followed by an approved v3 release.
