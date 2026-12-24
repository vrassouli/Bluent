# Calendar #478 — implementation and acceptance evidence

> Source/runtime/design and hosted CI evidence for v3/issue-478-calendar. The previous hosted-verified PR head `7787f0b95def0a374c56658d555492cb466cb202` had 64 successful checks, one unrelated DataPager matrix item skipped, and zero failures. Final local verification now includes a bounded visible-month grid regression (12 months, 28–42 grid cells, maximum 42), 10/10 focused tests, 671/671 full Release tests and a zero-warning/error Release build. The canonical Penpot page and three boards are ACCEPTED · AI REVIEW under the maintainer-directed delegated design decision. PR #641 merged into bluent-v3 on 2026-12-13 at 12:49:58 UTC as a78edb3f21f9cd4dcfa477e574f3e84d2807c4ed. Issue #478 is Closed and Project #5 is Done. The component remains unreleased; native OS contrast, spoken assistive-technology and pixel-diff certification are not claimed.

## Delegated review record

See [AI-REVIEW.md](AI-REVIEW.md) for the concrete findings, severity, fixes, criteria and residual gates from the delegated source/design/accessibility review.

## Source and branch

- Issue: https://github.com/vrassouli/Bluent/issues/478
- Branch: v3/issue-478-calendar
- Intended PR base: bluent-v3
- Component: src/Bluent.UI/Components/CalendarComponent/
- Demo route: /components/calendars
- Focused tests: tests/RegexSampleGeneratorTest/DateFieldCalendarRenderSemanticsTests.cs
- Browser probe: scripts/quality/probe_v3_calendar_adjacent.mjs
- Runner: scripts/quality/run_v3_calendar_adjacent.ps1

## Local browser matrix

The probe exercises the adjacent-month selection contract from a December 2026 view while choosing November 29, 2026. It gates selection on a deliberately blocked asynchronous MonthChanged callback, then releases the callback and verifies that SelectedDateChanged starts only afterwards. It checks that the view moves before the value commits, the value remains unchanged while the month callback is blocked, the final selected cell remains in the new month, and no uncaught browser JavaScript exception occurs. After the parent-controlled SelectedDateChanged callback completes, focus returns to the selected day; exactly one enabled day button is the grid Tab stop; ArrowLeft moves actual focus to November 28 without changing the selected value.

| Browser | Render mode | Assertions | Result |
|---|---|---:|---|
| Chrome | WebAssembly | 13/13 | Pass |
| Edge | WebAssembly | 13/13 | Pass |
| Chrome | Production-published InteractiveServer | 14/14 | Pass |
| Edge | Production-published InteractiveServer | 14/14 | Pass |
| **Total** | **2 browsers × 2 render modes** | **54/54** | **Pass** |

The Server cells additionally wait for a real /_blazor WebSocket handshake and require HTTP 101 before dispatching input (one extra assertion per Server cell). The matrix therefore has 26 WebAssembly assertions and 28 production InteractiveServer assertions. These are local CDP runs on the current worktree, not hosted GitHub Actions results.

Reports and viewport screenshots are retained under runtime/:
- calendar-adjacent-chrome-webassembly.json / .png
- calendar-adjacent-edge-webassembly.json / .png
- calendar-adjacent-chrome-server.json / .png
- calendar-adjacent-edge-server.json / .png

## Renderer/build checkpoints

The focused Calendar/DateField renderer test filter now passes 10/10. It includes a 12-month grid bound check: every visible month renders a whole number of seven-day rows with 28–42 grid cells, and the sampled year exercises the 42-cell maximum. After rebasing onto the advanced bluent-v3 base (including DataList #475 and Wizard #479), the complete Release solution build passes with 0 warnings/errors and the complete suite passes 671/671. Sass and the official BundleMinify build target were rerun from the merged source; both Wizard and Calendar styles are present in the generated CSS bundles.

The exact reviewed source commit is recorded in AI-REVIEW.md. The browser evidence below was rerun after the base rebase and generated CSS reconciliation. The exact commands are:

~~~powershell
npm run build:scss --prefix src/Bluent.UI
dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter FullyQualifiedName~DateFieldCalendarRenderSemanticsTests
dotnet build src/Bluent.UI/Bluent.UI.csproj --configuration Release --no-restore -warnaserror
dotnet build src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj --configuration Release --no-restore -warnaserror
dotnet build src/Bluent.UI.Demo.SSR/Bluent.UI.Demo.SSR.csproj --configuration Release --no-restore -warnaserror
dotnet build src/Bluent.UI.Demo/Bluent.UI.Demo.csproj --configuration Release --no-restore -warnaserror
dotnet build Bluent.sln --configuration Release --no-restore -warnaserror
dotnet test Bluent.sln --configuration Release --no-build --no-restore
~~~

## Review performed by the agent

- Source review: generic value conversion, controlled selection, inclusive bounds, month/year period filtering, active culture calendar arithmetic, MonthChanged await ownership, selection callback order, focus/keyboard handlers and explicit disposal were inspected.
- Public API: no new direct parameter, enum value, method, callback, DI service or package is added. Day ARIA ownership is moved to the selected gridcell; day buttons no longer advertise toggle-button semantics. Year choice buttons receive explicit accessible names.
- Styling: standalone Calendar base styles use existing theme/component roles, logical layout, visible focus, dark fallback, forced-colors system colors and reduced-motion. DateField-specific geometry was kept intact.
- Tests: renderer expectations were updated to cover the new day-grid semantics and accessible year names.
- Demo: the existing Calendar showcase was expanded for day/month/year selection, bounds, custom date classes, DateOnly binding and en-US/fa-IR/he-IL culture examples.
- AI review is an agent-performed technical/source review, not an independent maintainer review, human designer signature, or accessibility certification.

## Design provenance and visual parity

The actual owned Penpot document is now verified:
- File: **Bluent v3 Design System**, `b64f6665-c9ab-80b5-8008-c4ac99d9d000`.
- Revision inspected: **1208**.
- Page: `89 · Calendar anatomy, states & accessibility · #478 · ACCEPTED · AI REVIEW`, `051a1ecc-751a-80d6-8009-16ce7cfdf837`.
- Editable boards:
  - Anatomy/API/primary composition: `051a1ecc-751a-80d6-8009-16ceef0a2853`.
  - States/bounds/Light+Dark themes: `051a1ecc-751a-80d6-8009-16cf09d97bb2`.
  - Keyboard/accessibility/RTL/responsive: `051a1ecc-751a-80d6-8009-16cf240e6b7b`.

All three boards were exported and inspected. The state board includes a visible Dark theme specimen for Normal, Today, Selected and Unavailable; focus is called out separately from selection. The Penpot page plugin status is `DESIGN ACCEPTED — maintainer-directed delegated AI review on 2026-12-13`; all three board badges read `AI ACCEPTED`. This is not an independent human designer signature.

Live demo comparisons were performed in Light/LTR desktop, Dark/LTR desktop, and Dark/Persian RTL at 390px. The main showcase now presents Today (December 13, 2026) separately from Selected (December 15, 2026), matching the board's semantic-state distinction. Persian RTL preserves the Saturday-first week order and localized date names. At 390px, the demo shell navigation must be collapsed to expose the content area; the Calendar card/grid fit in the remaining viewport.

This is maintainer-directed delegated AI source/design review and visual inspection, not an independent human designer signature or screenshot pixel-diff certification. No Figma fallback was used; it was unnecessary once the correct Penpot file reconnected.

## Explicit evidence limits

1. Native Windows Contrast Themes and spoken Narrator/NVDA/VoiceOver checks remain unperformed and are not inferred from browser forced-colors or DOM evidence.
2. Screenshot pixel-diff certification is not available; current parity is the documented delegated AI visual inspection.
3. The task is unreleased until the separate Bluent v3 release decision. No stable Dev/main/2.x package, release or deployment is part of this task.

No stable Dev, main, v2.x branch, NuGet package, release or deployment was changed.

## Final merge closeout — 2026-12-13

- PR #641 merged into bluent-v3 at 12:49:58 UTC.
- Final PR head: 0e5e2826721afe95f636e10009e78e3e7b6e12fe.
- Merge commit: a78edb3f21f9cd4dcfa477e574f3e84d2807c4ed.
- Exact-head hosted checks: **65 total; 64 success / 1 skipped / 0 failures / 0 pending**. The only skip is the unrelated DataPager compatibility cell.
- Hosted Release validation confirms **671/671** full solution tests, 0 failed, 0 skipped; Release build has 0 warnings / 0 errors. The older 650/650 entry described a prior validation snapshot and is superseded by the final exact-head job log.
- Issue #478 is Closed and Project #5 Status is Done.
- Retained local Calendar browser matrix: 54/54; original focused issue-level suite: 10/10; current #424 worktree focused suite: 11/11.
- Page 89's three editable Penpot boards received maintainer-directed delegated AI review. Native OS Contrast Themes, spoken AT and screenshot pixel-diff certification are not claimed.
- The component is integrated into bluent-v3 but remains unreleased; no Dev/main/2.x/NuGet/stable-release/deployment change was part of this task.
## M126 — bounded grid, culture and focus lifecycle

- Issue #478 / PR #641: merged into bluent-v3 on 2026-12-13; merge commit a78edb3f21f9cd4dcfa477e574f3e84d2807c4ed. Issue Closed; Project #5 Done.
- Hosted CI: 64 success / 1 unrelated DataPager skip / 0 failures. Hosted Release tests: 671/671; build 0 warnings / 0 errors.
- Original bounded-grid renderer suite: 10/10; current #424 Calendar-focused tests: 11/11.
- DaySelect uses a culture-driven seven-column grid padded to whole weeks. Tests sample all 12 Gregorian months in 2026 and require 28–42 cells. Hebrew 5784 verifies the 13th month; Persian culture verifies Saturday-first localized/RTL behavior.
- MonthSelect is bounded by the active calendar month count (maximum 13); YearSelect pages a maximum 12-year window. Bounds are inclusive; periods without any selectable date are disabled; reversed bounds throw.
- Grid selection semantics: aria-selected=true only on the selected gridcell, no aria-pressed on day buttons, aria-current=date for today, full localized day names, localized weekday headers and one roving day Tab stop.
- Retained browser evidence: 54/54 across Chrome/Edge × WASM/production InteractiveServer, scoped to adjacent-month callback/focus, one enabled day Tab stop, ArrowLeft and Server SignalR HTTP 101. It is not a complete every-key/every-culture keyboard matrix.
- No native Windows Contrast Themes or spoken AT acceptance was performed for Calendar #478; no human designer sign-off or pixel-diff certification is claimed. Three editable Page 89 Penpot boards received the maintainer-directed delegated AI review.
- Detailed M126 criteria and limits are recorded in docs/v3/quality/reviews/issue-478.md.
