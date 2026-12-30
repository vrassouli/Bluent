# Calendar — Fluent 2 design and API contract (#478)

> Implementation and maintainer-directed delegated AI design acceptance complete; the canonical Penpot page and three boards are ACCEPTED · AI REVIEW. This is not an independent human designer signature or pixel-diff certification. The v3 component remains unreleased.

## Design provenance and gate

- Canonical owned Penpot file: **Bluent v3 Design System**, file ID `b64f6665-c9ab-80b5-8008-c4ac99d9d000`.
- Verified Penpot document revision at review: **1208**.
- Page: `89 · Calendar anatomy, states & accessibility · #478 · ACCEPTED · AI REVIEW`, page ID `051a1ecc-751a-80d6-8009-16ce7cfdf837`.
- Page plugin data records issue `478`, the canonical file ID, and status `DESIGN ACCEPTED — maintainer-directed delegated AI review on 2026-12-13`; the three visible board badges read `AI ACCEPTED`. This is not an independent human designer signature.
- Editable boards:
  - Anatomy and primary composition: `051a1ecc-751a-80d6-8009-16ceef0a2853`.
  - States, bounds, Light and Dark themes: `051a1ecc-751a-80d6-8009-16cf09d97bb2`.
  - Keyboard, accessibility, RTL and responsive behavior: `051a1ecc-751a-80d6-8009-16cf240e6b7b`.
- All three boards were exported and visually inspected from the canonical file. The states board was extended with a visible Dark theme specimen for Normal, Today, Selected and Unavailable; focus is explicitly separate from selection.
- Delegated AI review compared the boards with component source and the live `/components/calendars` demo in Light/LTR desktop, Dark/LTR desktop, and Dark/Persian RTL at a 390px viewport. The selected day is visually distinct from Today; the calendar keeps its seven-column grid, Persian week order and localized date names. At narrow width, the demo shell navigation must be collapsed to expose the content area; the Calendar card and date grid then remain within the viewport.
- The page and three boards are marked `ACCEPTED · AI REVIEW` under the maintainer-directed task decision. No independent human designer signature or screenshot pixel-diff certification is claimed.
- The upstream Microsoft Fluent 2 Community file is read-only reference and was not edited.

## Design intent

Calendar is a compact, culture-aware date selection control, not an event scheduler. The visual direction is a restrained Fluent-style picker: clear month context, compact previous/next affordances, a seven-column date grid, quiet non-selected cells, clear selected/today distinction, and legible focus/disabled states. Month and year selection remain compact option grids. Keep date selection distinct from event or availability presentation.

Use existing Bluent component tokens and shared Button/Popover primitives rather than adding a Calendar-only public density, size or theme-token API. The surrounding DateField/Popover composition owns popup placement and dismissal. Calendar owns view and date selection. Avoid adding an additional overlay, focus trap or competing close lifecycle.

## Public source/API inventory

Namespace: Bluent.UI.Components.

| Type/member | Source-backed signature | Contract |
|---|---|---|
| Calendar<TValue> | public partial class Calendar<TValue> : IAsyncDisposable | Generic date-selection component. |
| SelectedDate | TValue | Input value; supported value shapes are DateTime/DateTime?/DateOnly/DateOnly?. |
| SelectedDateChanged | EventCallback<TValue> | Awaited after selection commits. |
| MonthChanged | EventCallback<DateOnly> | Awaited on actual view-month changes and parent parameter month changes. The DateOnly identifies a date in the visible month and is not guaranteed to be day 1. |
| Culture | CultureInfo | Defaults to CurrentUICulture; determines active calendar, visible names/order and direction. |
| Mode | CalendarMode | DaySelect (default), MonthSelect or YearSelect. |
| DateClass | Func<DateOnly, string>? | Optional class callback per date. |
| Min, Max | DateTime? | Inclusive date bounds; time component is ignored. |
| Cascading owner | Popover? | Optional existing popup owner, normally supplied by DateField. |
| Shared base | BluentUiComponentBase | Common Id/Class/Style/AdditionalAttributes/Tooltip members are inherited. |
| Lifecycle | Explicit IAsyncDisposable.DisposeAsync() | Existing internal interop cleanup; no new consumer method. |

CalendarMode has exactly DaySelect, MonthSelect, YearSelect. #478 adds no new public parameter, enum value, method, callback, service, package or public asset. No loading/empty/error/provider/event collection or virtualization API is introduced.

## Behavior and state contract

- All view arithmetic uses Culture.DateTimeFormat.Calendar, not Gregorian month arithmetic hard-coded into the control. A calendar can expose 13 months in a leap year.
- Min/Max are inclusive calendar-date boundaries. Min.Date > Max.Date throws ArgumentException. Month/year choices are enabled only when their period intersects at least one selectable date.
- A selected adjacent-month date changes the view first; MonthChanged is awaited before selection is committed and SelectedDateChanged is invoked. For standalone Calendar, actual focus is restored only after the parent-controlled SelectedDateChanged callback completes, so interim parameter renders cannot consume the focus request.
- Same-month view transitions are silent. Parent-driven SelectedDate changes that cross a month await one notification in OnParametersSetAsync.
- MonthSelect/YearSelect preserve a current selectable date in the chosen period; otherwise they choose the first available date.
- The public generic value shape is date-only. Time-of-day is not retained as a time selection model.
- DateClass is invoked with DateOnly; its result is a consumer-owned CSS class hook, not an event or state callback.
- DateField's three-column selection grid is a composition-specific variant. Standalone Calendar keeps four columns.
- Popover owns outside dismissal, Escape/trigger focus restoration and popup placement. Calendar does not own those behaviors.

## Fluent/accessibility review checklist

| Concern | Contract / review decision |
|---|---|
| Day semantics | Native table/grid, row and columnheader semantics, gridcell selection state. |
| Selection state | aria-selected=true on the selected gridcell only; no aria-selected=false; day buttons do not misuse aria-pressed. |
| Today | Native date button is identified with aria-current=date. |
| Names | Date buttons use full localized date names; weekday abbreviations expose full localized name; month/year options have explicit names. |
| Keyboard | One roving Tab stop; Arrow/Home/End/Page navigation follows culture and RTL; Tab exits naturally. |
| Focus | Popover owns popup lifecycle; DateField Calendar's focus-leave observer is disposed. |
| Disabled/bounds | Native disabled state and non-selectable period semantics track inclusive bounds. |
| Responsive | Compact component width; showcase wraps at narrow widths; verify 320/390 widths in the browser before claiming complete responsive parity. |
| RTL | Logical CSS and Culture.TextInfo.IsRightToLeft affect date grid direction and horizontal movement. |
| Themes | Existing Bluent Light/Dark roles; do not introduce a new global token. |
| Forced colors | Uses system colors/forced-colors CSS; native OS High Contrast remains a separate test. |
| Motion | Reduced-motion rules suppress non-essential transition movement. |
| Localization | Culture-aware names and date/calendar arithmetic; demo includes English, Persian and Hebrew. |

## Source parity and known limitations

Implementation files are listed in the [canonical component reference](../components/calendar.md). A 2×2 local Chrome/Edge × WebAssembly/production InteractiveServer adjacent-month and keyboard-focus probe passes 54/54 assertions (13 per WebAssembly cell, 14 per Server cell including HTTP 101). The renderer test suite also verifies each of the 12 Gregorian months in 2026 produces a whole-number-of-seven grid between 28 and 42 cells; 42 is the enforced maximum. The three canonical Penpot boards were compared against live demo captures in Light/Dark, LTR/Persian RTL and desktop/390px viewports and accepted through the maintainer-directed delegated AI review. This is not pixel-diff certification or an independent human designer signature.

The design page is in the correct canonical owned Penpot file and is ACCEPTED · AI REVIEW following the maintainer-directed delegated review. Native Windows Contrast Themes, spoken assistive technology and screenshot pixel-diff remain explicitly unclaimed. Therefore:
- no human or maintainer design approval is claimed;
- no pixel-diff certification is claimed;
- exact-head hosted GitHub CI has passed (64 successful checks, one unrelated DataPager matrix item skipped, zero failures); no human approval is inferred;
- native OS contrast, spoken AT approval and screenshot pixel-diff certification are not claimed;
- visual acceptance is limited to the exported board and live demo comparisons documented above.

## Jalali localization follow-up — Issue #666

This follow-up is a localization-only extension to the existing Calendar contract. It does not reopen or change the #478 component design, public API, selection model, date arithmetic, bounds, or callback sequencing.

- Owned Penpot file: **Bluent v3 Design System** (b64f6665-c9ab-80b5-8008-c4ac99d9d000).
- Context page: **Page 89 · Calendar anatomy, states & accessibility** (051a1ecc-751a-80d6-8009-16ce7cfdf837).
- Supplemental board: **#666 · Calendar Jalali localization · DRAFT** (7a328fe9-730b-808a-8009-1fe1d3760c81).
- The supplemental board documents all twelve Persian month names, all seven full weekday names, Saturday-first order, RTL presentation, culture boundaries, and the invariant that PersianCalendar continues to own date arithmetic. Runtime resources are present in both fa-IR and neutral resource sets so WebAssembly can resolve the names without depending on optional satellite-culture loading.
- The board is an engineering design draft; no independent human designer approval, final visual sign-off, or pixel-diff acceptance is claimed.

Implementation parity is checked by the Issue #666 renderer test and the live Calendar demo where runtime verification is available. The component remains unreleased on the isolated bluent-v3 line.
## References

- [Fluent 2 Date Picker / Calendar](https://fluent2.microsoft.design/components/web/react/core/datepicker/usage) — upstream behavioral/visual reference, not an API contract for Bluent.
- [WAI-ARIA Authoring Practices: Grid Pattern](https://www.w3.org/WAI/ARIA/apg/patterns/grid/) — interaction pattern reference; native screen-reader output must still be tested on supported platforms.
- [Issue #478](https://github.com/vrassouli/Bluent/issues/478).
- [Calendar v3 component reference](../components/calendar.md).
- [Issue #478 evidence](../quality/evidence/issue-478/README.md).
