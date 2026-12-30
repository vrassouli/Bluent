# Bluent v3 Calendar — Jalali localization follow-up (#666)

> Unreleased v3 bug fix. Use only on v3/issue-666-calendar-jalali-localization, targeting bluent-v3. The existing 2.x Calendar documentation and shipped package remain authoritative for released consumers.

## Sources of truth

- Issue: https://github.com/vrassouli/Bluent/issues/666
- Parent Calendar contract: docs/v3/components/calendar.md
- Parent design/API contract with #666 addendum: docs/v3/design/CALENDAR-DESIGN-AND-API-CONTRACT.md
- Evidence: docs/v3/quality/evidence/issue-666/README.md
- Review record: docs/v3/quality/reviews/issue-666.md
- Owned Penpot: Bluent v3 Design System, file b64f6665-c9ab-80b5-8008-c4ac99d9d000, context page 89 051a1ecc-751a-80d6-8009-16ce7cfdf837; supplemental DRAFT board 7a328fe9-730b-808a-8009-1fe1d3760c81.
- Source: src/Bluent.UI/Components/CalendarComponent/Calendar.razor(.cs).
- Persian resources: src/Bluent.UI/Components/CalendarComponent/Resources/CalendarResources.fa-IR.resx.
- Focused tests: tests/RegexSampleGeneratorTest/DateFieldCalendarRenderSemanticsTests.cs.

## Non-negotiable behavior

- Keep Culture.DateTimeFormat.Calendar as the sole authority for all calendar arithmetic, year/month/day extraction, day counts, leap years, navigation, Min/Max, and selected dates.
- Apply explicit Jalali labels only when the culture language is Persian (TwoLetterISOLanguageName == "fa") and the active calendar is PersianCalendar.
- The twelve full Jalali month names, seven full weekday names indexed by DayOfWeek, and compact weekday glyphs are mirrored in CalendarResources.fa-IR.resx and neutral CalendarResources.resx. Keep both sets aligned: the neutral fallback is required for WebAssembly when a passed fa-IR CultureInfo does not cause satellite-resource loading.
- Persian PersianCalendar presentation is Saturday-first, independently of missing/trimmed runtime first-day culture metadata. WebAssembly runtime verification is required; HtmlRenderer alone did not reveal the original satellite-resource fallback defect.
- Use the same explicit resources in visible month names, weekday title/abbr, month selection, accessible date labels, and the existing accessible heading.
- For every other culture/calendar combination, keep the existing Culture.DateTimeFormat path.
- Do not add a public parameter/event/API, change callback sequencing, alter date values, or add date conversion logic.
- Keep RTL direction from the supplied culture; do not reverse DOM or keyboard order.

## Verification

    dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj -c Release --no-restore --filter FullyQualifiedName~DateFieldCalendarRenderSemanticsTests
    dotnet build src/Bluent.UI/Bluent.UI.csproj -c Release --no-restore -warnaserror
    dotnet build src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj -c Release --no-restore -warnaserror
    dotnet build src/Bluent.UI.Demo.SSR/Bluent.UI.Demo.SSR.csproj -c Release --no-restore -warnaserror
    dotnet build Bluent.sln -c Release --no-restore -warnaserror
    dotnet test Bluent.sln -c Release --no-build --no-restore
    python scripts/quality/check_v3_docs_contract.py
    python scripts/quality/check_v3_skill_contract.py
    python scripts/quality/check_markdown_links.py

Record real-browser tests separately from renderer tests. Do not claim native OS contrast, spoken AT, pixel-diff, or human design approval without performing those specific checks.

## Release boundary

No merge into Dev, main, stable/release branches or 2.x; no NuGet publish, tag, release or deployment. A task PR must target bluent-v3. Review and Done require the actual Project #5 workflow gates and retained exact-head evidence.