# Bluent v3 Calendar — Issue #478 task Skill

> Completed and merged into bluent-v3 via PR #641 on 2026-12-13 (merge commit a78edb3f21f9cd4dcfa477e574f3e84d2807c4ed). Issue #478 is Closed and Project #5 is Done. Calendar remains unreleased v3 work. Use for the v3 Calendar contract; the existing 2.x Calendar reference remains authoritative for released consumers.

## Workflow and source of truth

- Issue: https://github.com/vrassouli/Bluent/issues/478
- Canonical v3 component reference: docs/v3/components/calendar.md
- Design/API contract and provenance: docs/v3/design/CALENDAR-DESIGN-AND-API-CONTRACT.md
- Evidence: docs/v3/quality/evidence/issue-478/README.md
- Source: src/Bluent.UI/Components/CalendarComponent/
- Demo: /components/calendars, src/Bluent.UI.Demo.Pages/Pages/Components/Calendars.razor
- Focused test suite: tests/RegexSampleGeneratorTest/DateFieldCalendarRenderSemanticsTests.cs
- Historical task branch: v3/issue-478-calendar; PR #641 was merged into bluent-v3 at a78edb3f21f9cd4dcfa477e574f3e84d2807c4ed. Issue #478 is Closed; Project #5 is Done.

## Public contract

Calendar<TValue> direct parameters are exactly:
- SelectedDate : TValue
- SelectedDateChanged : EventCallback<TValue>
- MonthChanged : EventCallback<DateOnly>
- Culture : CultureInfo
- Mode : CalendarMode (DaySelect, MonthSelect, YearSelect)
- DateClass : Func<DateOnly, string>?
- Min : DateTime?
- Max : DateTime?

Supported value shapes are DateTime/DateTime?/DateOnly/DateOnly?. The component inherits common Id/Class/Style/AdditionalAttributes/Tooltip members. It implements IAsyncDisposable explicitly for internal interop cleanup; do not document that as a new public consumer method. There is no Calendar provider, event list, virtualization, loading/error contract or additional public API.

## Behavioral invariants

- The active Culture.DateTimeFormat.Calendar owns month/year/day arithmetic and names; include 13-month leap-year coverage.
- Min/Max are inclusive date boundaries; time-of-day is ignored. Reject Min.Date > Max.Date.
- A day selected from an adjacent month first awaits MonthChanged after updating the view, then commits SelectedDate and awaits SelectedDateChanged. For standalone Calendar, focus is queued only after the controlled SelectedDateChanged callback completes; this prevents intermediate parent renders from consuming the pending focus request.
- Same-month view updates suppress duplicate MonthChanged. Parent parameter changes crossing months also await one MonthChanged callback. The callback's DateOnly identifies a date in the visible month; it is not guaranteed to be day 1.
- Parent owns SelectedDate persistence. MonthChanged is notification only; it does not fetch event data.
- Month/year choices remain disabled when their period has no selectable date. Day buttons are native controls with one roving tabindex.
- Day selected state belongs to the gridcell via aria-selected=true only; do not use aria-pressed on day buttons. Month/year option buttons retain aria-pressed.
- Standalone selection grid is four columns. DateField composition uses three columns.
- Popover owns popup position, dismissal and trigger focus restoration. DateField Calendar owns only its scoped tab-exit observer and disposes it.
- Use existing theme/component tokens, logical CSS, focus-visible, forced-colors and reduced-motion. Add no global tokens or density/size parameters.

## Verification

~~~powershell
npm run build:scss --prefix src/Bluent.UI
dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter FullyQualifiedName~DateFieldCalendarRenderSemanticsTests
dotnet build src/Bluent.UI/Bluent.UI.csproj --configuration Release --no-restore -warnaserror
dotnet build src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj --configuration Release --no-restore -warnaserror
dotnet build src/Bluent.UI.Demo.SSR/Bluent.UI.Demo.SSR.csproj --configuration Release --no-restore -warnaserror
dotnet build Bluent.sln --configuration Release --no-restore -warnaserror
dotnet test Bluent.sln --configuration Release --no-build --no-restore
node --check scripts/quality/probe_v3_calendar_adjacent.mjs
pwsh -NoProfile -File scripts/quality/run_v3_calendar_adjacent.ps1 -Browser Chrome -Mode WebAssembly
pwsh -NoProfile -File scripts/quality/run_v3_calendar_adjacent.ps1 -Browser Edge -Mode WebAssembly
pwsh -NoProfile -File scripts/quality/run_v3_calendar_adjacent.ps1 -Browser Chrome -Mode Server
pwsh -NoProfile -File scripts/quality/run_v3_calendar_adjacent.ps1 -Browser Edge -Mode Server
python scripts/quality/check_v3_docs_contract.py
python scripts/quality/check_v3_skill_contract.py
python scripts/quality/check_markdown_links.py
~~~

Current local browser evidence is 54/54 across Chrome/Edge × WebAssembly/production InteractiveServer: 13 assertions per WebAssembly cell and 14 per Server cell (including the SignalR HTTP 101 gate). The probe verifies post-callback selected-day focus, exactly one enabled day Tab stop and ArrowLeft movement without changing selection. The original focused renderer suite is 10/10 and includes all 12 Gregorian months of 2026; the current #424 worktree focused suite is 11/11. The month grid stays at 28–42 cells, in seven-cell rows, with a 42-cell maximum. PR #641 final head 0e5e2826721afe95f636e10009e78e3e7b6e12fe passed 64 hosted checks with one unrelated DataPager skip and merged as a78edb3f21f9cd4dcfa477e574f3e84d2807c4ed. Hosted Release tests: 671/671; build: 0 warnings / 0 errors. Native OS contrast, spoken AT and screenshot pixel-diff are not claimed.

## Design provenance and residual gates

The canonical owned Penpot file **Bluent v3 Design System** is verified as `b64f6665-c9ab-80b5-8008-c4ac99d9d000` (revision 1208). Page `89 · Calendar anatomy, states & accessibility · #478 · ACCEPTED · AI REVIEW` is `051a1ecc-751a-80d6-8009-16ce7cfdf837`; its three editable boards are listed in `docs/v3/design/CALENDAR-DESIGN-AND-API-CONTRACT.md` and visibly marked AI ACCEPTED. The boards were exported and compared with the live demo in Light/Dark, LTR/Persian RTL, desktop and 390px viewports. This is maintainer-directed delegated AI design acceptance, not an independent human designer signature or pixel-diff certification. Native OS contrast and spoken AT remain separate limits.

## M120/M121 migration closeout

- M120 records callback ordering: adjacent-month selection awaits MonthChanged, then controlled SelectedDateChanged; parent parameter month changes await one notification; same-month changes suppress duplicates; standalone focus is queued after the parent callback completes.
- M121 records month-view transition timing: month/year/day keyboard/navigation paths await ChangeViewDateAsync; transition direction and subsequent focus are applied only after the asynchronous month notification returns.
- Final PR #641 head 0e5e2826721afe95f636e10009e78e3e7b6e12fe merged at a78edb3f21f9cd4dcfa477e574f3e84d2807c4ed on 2026-12-13. Issue #478 Closed; Project #5 Done.
- Hosted checks: 64 success / 1 unrelated DataPager skip / 0 failures. Full Release tests: 671/671; build: 0 warnings / 0 errors.
- Current focused renderer tests: 11/11; retained Chrome/Edge x WebAssembly/InteractiveServer adjacent-month focus matrix: 54/54.
- Calendar remains unreleased v3 work; native OS Contrast Themes, spoken AT and screenshot pixel-diff are not claimed.
- Detailed issue review: ../../../docs/v3/quality/reviews/issue-478.md.
## M126 bounded grid and keyboard lifecycle acceptance

- Calendar retains exactly eight direct parameters and DateTime/DateOnly nullable/non-nullable value shapes. No provider, event, virtualization or multi-select API is introduced.
- DaySelect is a seven-column grid padded to whole weeks; renderer tests cover all 12 Gregorian months in 2026 and require 28–42 cells. MonthSelect is bounded to the active calendar month count (maximum 13); YearSelect exposes a page of at most 12 years.
- Min/Max are inclusive dates; reversed bounds throw. Periods with no selectable date are disabled. Gridcell alone carries aria-selected=true; day buttons do not carry aria-pressed; today is aria-current=date; one day button has tabindex=0.
- Culture.DateTimeFormat.Calendar drives arithmetic, names and weekday order; Hebrew 13-month and Persian Saturday-first RTL coverage are included. DateField uses a three-column selection grid; standalone Calendar uses four columns.
- Original bounded-grid/renderer suite: 10/10; current #424 worktree Calendar-focused suite: 11/11. Browser adjacent-selection/focus matrix: 54/54 across Chrome/Edge × WASM/production InteractiveServer; its exact scope is in the Issue #478 review.
- Final PR #641 merge: a78edb3f21f9cd4dcfa477e574f3e84d2807c4ed; Issue #478 Closed; Project #5 Done. Hosted checks 64 success / 1 unrelated skip / 0 failures; Release suite 671/671.
- Native Windows Contrast Themes and spoken Narrator/NVDA/VoiceOver were not performed for Calendar #478. No independent human designer sign-off or pixel-diff certification is claimed.
- Full acceptance: ../../../docs/v3/quality/reviews/issue-478.md and ../../../docs/v3/quality/evidence/issue-478/README.md.
