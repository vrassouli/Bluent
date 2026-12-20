# Issue #666 — Calendar Jalali localization evidence

Status: implementation and delegated AI review complete; exact-head CI passed; pending squash integration into unreleased bluent-v3 only.

## Scope and design provenance

- Issue: https://github.com/vrassouli/Bluent/issues/666
- Parent component issue: https://github.com/vrassouli/Bluent/issues/478 (completed and integrated into bluent-v3).
- Owned Penpot file: Bluent v3 Design System, b64f6665-c9ab-80b5-8008-c4ac99d9d000.
- Context page: Page 89, 051a1ecc-751a-80d6-8009-16ce7cfdf837.
- Supplemental design board: 7a328fe9-730b-808a-8009-1fe1d3760c81, DRAFT. It is not represented as final design approval.

## Implementation contract

- Only Persian language cultures whose active calendar is PersianCalendar use the explicit Jalali resource keys.
- All twelve Jalali months, all seven full weekday names, and compact weekday labels are mirrored in CalendarResources.fa-IR.resx and neutral CalendarResources.resx.
- The neutral resource fallback is intentional: it keeps explicit Persian labels available in WebAssembly when a caller passes fa-IR but the runtime has not loaded the satellite culture assembly.
- Persian week ordering is Saturday-first. Day column headers retain full names in title/abbr; the date buttons use a Persian-script accessible date label.
- Culture.DateTimeFormat.Calendar remains the only source for date calculations, day counts, month/year navigation and selected values.
- Other culture/calendar combinations continue to use their existing DateTimeFormat data.
- No public API, migration, styling token or runtime JavaScript change is introduced.

## Verification

| Check | Result |
|---|---|
| New PersianCalendarUsesPersianMonthAndWeekdayNamesInSaturdayFirstOrder regression | PASS (1/1) |
| Full DateFieldCalendarRenderSemanticsTests | PASS (11/11), including existing Hebrew 13-month coverage |
| Release build Bluent.UI (-warnaserror) | PASS, 0 warnings / 0 errors |
| Release build Demo.Pages (-warnaserror) | PASS, 0 warnings / 0 errors |
| Release build Demo.SSR (-warnaserror) | PASS, 0 warnings / 0 errors |
| Release build Bluent.sln (-warnaserror) | PASS, 0 warnings / 0 errors |
| Full Release solution test suite (--no-build --no-restore) | PASS (1073/1073) |
| Debug build Demo (-warnaserror) | PASS, 0 warnings / 0 errors |
| Chrome + local Debug WebAssembly, fa-IR | PASS: Persian-script visible month name, all seven full weekday labels, compact weekday glyphs, all twelve MonthSelect names, Persian day-button accessible names, RTL and Saturday-first order |
| Chrome + local Debug WebAssembly, en-US | PASS: Gregorian month/day names and Sunday-first weekday sequence remain English |
| Chrome + local Debug WebAssembly, he-IL | PASS: HebrewCalendar month/date labels remain on the existing culture path; Hebrew 13-month behavior remains intact |

The browser check used the existing /components/calendars showcase and its culture selector; no QA-only product fixture or public API was added.

## Runtime and design evidence limits

- Browser checks were performed in Chrome on the local Debug WebAssembly host. An Edge run and production-published InteractiveServer runtime matrix are not claimed.
- Native Windows Contrast Themes, spoken screen-reader testing, pixel-diff certification and independent human design approval are not claimed.
- The Penpot board remains DRAFT pending final visual comparison.

## Hosted PR verification and acceptance

- Exact PR head: `309dd32cccb90de35a5e7668fbc894e50eb22991` (before the review-record documentation-only follow-up commit).
- Exact-head GitHub Actions checks: **64 total — 57 successful, 7 skipped, 0 failed, 0 pending**. Skipped entries were non-applicable checks for unrelated components.
- PR review threads: none unresolved. GitHub reports the PR merge state as clean.
- Delegated AI technical review completed and accepted for squash merge into `bluent-v3`; this is not a human approval or a stable-release approval.
- Residual limits remain: Calendar-specific local runtime testing was Chrome Debug WebAssembly; no dedicated Edge or production InteractiveServer Calendar matrix, native Windows Contrast Themes, spoken screen-reader test, pixel-diff certification, or independent human designer sign-off is claimed.
