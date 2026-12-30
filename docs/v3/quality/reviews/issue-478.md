# Issue #478 — Calendar v3 migration acceptance review

## Final integration state

- Issue #478: **Closed**.
- Project #5 Status: **Done**.
- PR #641: **Merged into bluent-v3** on 2026-12-13 at 12:49:58 UTC.
- Final PR head: 0e5e2826721afe95f636e10009e78e3e7b6e12fe.
- Merge commit: a78edb3f21f9cd4dcfa477e574f3e84d2807c4ed.
- Exact-head hosted checks: **65 total; 64 success / 1 skipped / 0 failures / 0 pending**. The only skip is the unrelated DataPager compatibility matrix cell.
- This is integrated but unreleased v3 work. No stable Dev/main/2.x branch, NuGet package, release, tag or deployment was changed.

## M120 — Calendar selection callback ordering

**Classification: asynchronous callback-ordering correction; existing public API preserved.**

- When a user selects a day belonging to an adjacent month, OnSelectDate first awaits ChangeViewDateAsync. That updates the visible month and awaits MonthChanged exactly once before the component commits the selected value and awaits SelectedDateChanged.
- The parent therefore receives month notification before the date-selection callback. The selected day is not committed through the controlled selection callback until the month callback has completed.
- In standalone Calendar, focus is queued only after the parent-controlled SelectedDateChanged callback returns. This prevents a parent re-render during a pending callback from consuming focus against an intermediate view/value.
- Parent parameter updates that move the visible month capture one pending DateOnly and await one MonthChanged in OnParametersSetAsync. Same-month changes do not raise duplicate notifications.
- MonthChanged remains notification-only; it does not fetch event data or change the parent-owned SelectedDate. Its DateOnly value identifies a date inside the visible month and is not guaranteed to be day one.
- The active Culture.DateTimeFormat.Calendar continues to own month/day arithmetic and names, including non-Gregorian calendars.

## M121 — Calendar month-view transition timing

**Classification: async lifecycle/transition sequencing correction; no new public API.**

- ChangeViewDateAsync changes the clamped view date, compares the prior and resulting MonthStart, and awaits MonthChanged only when the active month actually changed.
- Previous/next month and year-range navigation, month/year selection, adjacent-month day selection, and keyboard navigation await ChangeViewDateAsync rather than dropping its returned task.
- Callers apply the directional transition class and queue the subsequent focus only after the awaited month callback has completed. This keeps transition direction/focus sequencing aligned with the final active month when a parent callback is asynchronous.
- OnMonthSelected and OnYearSelected also await the follow-on date-selection path in the corresponding MonthSelect / YearSelect modes. The component does not fire-and-forget the controlled callback chain.
- Updates that remain within the same active month suppress MonthChanged; the transition logic does not manufacture duplicate month notifications.
- The change does not add an animation API, parameter, event, service or new timing contract for consumers. It makes the existing callback chain awaitable and deterministic.

## M126 — Calendar bounded date selection and keyboard focus lifecycle

**Classification: finite-date-grid and keyboard/accessibility contract; public API preserved.**

- Calendar retains exactly eight direct parameters: SelectedDate, SelectedDateChanged, MonthChanged, Culture, Mode, DateClass, Min and Max. Supported value shapes remain DateTime, DateTime?, DateOnly and DateOnly?. No provider, event feed, multi/range selection, loading/error surface, virtualization API, new enum value or public callback is introduced.
- DaySelect creates a culture-ordered seven-column grid padded to whole weeks. The source computes leading cells from FirstDayOffset, then pads trailing cells to the next multiple of seven. The renderer regression samples all 12 Gregorian months in 2026 and requires each month to have 28–42 cells, divisible by seven; the 42-cell upper bound is explicitly exercised.
- MonthSelect offers at most the active calendar month count (including 13 months in a leap year). YearSelect uses a bounded 12-year window derived from the active calendar supported range; callers page between windows rather than rendering an unbounded year list.
- Min/Max are inclusive calendar-date boundaries; time-of-day is ignored. Reversed bounds fail fast with ArgumentException. Month/year choices are disabled when their whole period has no selectable date; day buttons use native disabled state for out-of-range dates.
- The table exposes grid/row/columnheader/gridcell semantics. Selection is represented by aria-selected=true on the selected gridcell only; non-selected cells omit the attribute and day buttons do not use aria-pressed. Today uses aria-current=date. Day buttons have full localized accessible names and one roving tabindex; weekday headers retain their full localized name through title/abbr.
- The active Culture.DateTimeFormat.Calendar owns date arithmetic, month count/names, weekday order and RTL behavior. Hebrew 5784 month selection explicitly exercises month 13; Persian culture exercises Saturday-first names/order and RTL output.
- MonthSelect and YearSelect use a three-column layout when hosted by DateField and four columns in standalone Calendar. The standalone mode retains its own four-direction focus model. DateField embedded selection grid keeps its composition-specific three-column ArrowUp/ArrowDown movement.
- Calendar owns date-grid state and focus; parent owns SelectedDate persistence; MonthChanged remains notification-only. Popover owns popup placement, dismissal and trigger focus restoration. Calendar internal JS focus module is disposed with the component; DateField composition scoped tab-exit observer is released by the existing component cleanup path.

**M126 verification and evidence**

- Original issue-level bounded-grid/renderer suite: 10/10. Current #424 worktree Calendar-focused renderer suite: 11/11. The suite covers the 12-month 2026 grid bound, a 42-cell six-week month, whole seven-cell rows, gridcell-only selected state, no aria-pressed on day buttons, accessible heading, Persian Saturday-first layout, Hebrew 13-month leap year, range-disabled periods and reversed bounds.
- Retained real-browser adjacent-selection/focus matrix: 54/54 across Chrome/Edge × WebAssembly/production InteractiveServer. Per-cell evidence is 13 assertions for WebAssembly and 14 for Server (including the SignalR HTTP 101 check). It verifies post-callback selected-day focus, exactly one enabled day Tab stop and ArrowLeft focus movement without mutating SelectedDate. This is not a full assertion of every arrow/Home/End/Page key across every culture.
- Final hosted PR #641 state is shared with M120/M121: 64 success / 1 unrelated DataPager conditional skip / 0 failures / 0 pending; full Release solution tests 671/671, build 0 warnings / 0 errors. PR #641 merged into bluent-v3 on 2026-12-13; Issue #478 Closed; Project #5 Done.
- Penpot: owned Bluent v3 Design System, Page 89, revision 1208, three editable boards for anatomy/API, states/bounds/Light-Dark and keyboard/accessibility/RTL/responsive. Maintainer-directed delegated AI design/source review is recorded; not independent human designer sign-off or screenshot pixel-diff certification.
- Native Windows Contrast Themes and spoken Narrator/NVDA/VoiceOver were not performed for this Calendar issue. Browser DOM/AX evidence is not spoken AT acceptance. DateField/Popover evidence in other issue records does not transfer to standalone Calendar acceptance.

This completes M126 bounded-grid, culture, bounds and focus/accessibility contribution to Issue #424. It shares Issue #478/PR #641 with M120 and M121; it does not create a second Issue or PR.
## Public API and scope

Calendar retains the existing eight direct parameters: SelectedDate, SelectedDateChanged, MonthChanged, Culture, Mode, DateClass, Min and Max. Supported value shapes remain DateTime, DateTime?, DateOnly and DateOnly?; inherited common Id, Class, Style, AdditionalAttributes and Tooltip members remain inherited. No new provider, event collection, virtualization, loading/error surface, DI service, enum value or public method was introduced.

The component remains a finite date picker, not an appointment/event planner. Its month grid is bounded to 28–42 cells (maximum 42). Parent owns selected-date persistence; MonthChanged is notification only. Min/Max remain inclusive date bounds, ignoring time-of-day. Popover retains popup positioning/dismissal/trigger focus restoration when Calendar is hosted by DateField.

## Verification

- Current #424 worktree DateFieldCalendarRenderSemanticsTests: **11/11 passed** (Release, --no-restore).
- Original issue-level focused renderer suite: **10/10** on its recorded acceptance snapshot, including the 12-month bounded-grid regression (28–42 cells, maximum 42).
- Final PR-head hosted Release solution validation (run 49106623238, job 151056626170): **671 passed, 0 failed, 0 skipped**. Release solution build: 0 warnings / 0 errors.
- Exact-head PR #641 hosted CI: **64 success / 1 unrelated conditional skip / 0 failures / 0 pending** across 65 check entries. The final PR head is 0e5e282...; the earlier 7787f0... run was a previous-head checkpoint, not the final head.
- Retained local real-browser adjacent-month/focus matrix: **54/54** across Chrome/Edge x WebAssembly/production InteractiveServer (13 assertions per WASM cell, 14 per Server cell; server cells include SignalR HTTP 101). The probe verifies post-callback focus, one enabled day Tab stop and ArrowLeft focus movement without changing selected value. Per-cell JSON and screenshots remain under docs/v3/quality/evidence/issue-478/runtime/.
- Current focused tests and retained browser matrix are distinct from the hosted Release total and hosted compatibility workflow rollup; counts are not combined.
- Design review inspected the owned Penpot Bluent v3 Design System, revision 1208, page 89 (051a1ecc-751a-80d6-8009-16ce7cfdf837) and all three editable boards for anatomy/API, states/bounds/Light-Dark, and keyboard/accessibility/RTL/responsive. The maintainer-directed delegated AI review is documented; it is not an independent human designer signature or screenshot pixel-diff certification.
- Native Windows Contrast Themes and spoken Narrator/NVDA/VoiceOver checks remain unperformed. Browser DOM/AX evidence is not a substitute for spoken AT acceptance.

## Findings and acceptance decision

No blocking issue remains in the API, adjacent-month callback order, month-change deduplication, transition sequencing, bounded grid or tested focus behavior. The component's public surface is preserved. AI-performed source/design review and the maintainer-directed design acceptance are recorded separately from human design sign-off.

Issue #478 / Project #5 are complete after PR #641 merged into bluent-v3. This completes the Calendar contributions M120 and M121 to Issue #424; it does not close Issue #424 itself.