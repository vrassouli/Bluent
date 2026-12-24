# Issue #438 — DateField v3 migration acceptance review

## Final integration state

- Issue #438: Closed (2026-11-28 07:44:41 UTC).
- GitHub Project #5 Status: Done (verified from the actual Status field).
- PR #569: Merged into bluent-v3 on 2026-11-28 07:43:50 UTC.
- Final PR head: faba12095f9339a513996d50779b268e676b3e53.
- Merge commit: 3107b0396c0213319e5ca68957d27de0a3e3dd06.
- Exact-head hosted workflow runs: 13/13 successful, 0 failed.
- Real Compatibility Browsers workflow: 30/30 jobs successful, 0 skipped / 0 failed. An older PR description contains a 32/32 summary; the enumerated final workflow-run job list returns 30 jobs, all successful, so 30/30 is the verified count.
- Hosted Release validation: full solution tests 219/219, 0 failed, 0 skipped; full Release build with warnings-as-errors: 0 warnings / 0 errors.
- This is integrated but unreleased v3 work. No Dev, main, stable/2.x branch, NuGet publication, stable release, tag or deployment was changed.

## Public API and migration contract

Classification: public API and binding signatures preserved; documented behavior changes for typed bounds, DateClass forwarding and reversed bounds.

- Public component remains Bluent.UI.Components.DateField<TValue> in package Bluent.UI; supported generic values are DateTime, DateTime?, DateOnly and DateOnly?.
- DateField declares seven direct parameters: Culture, Mode, DateClass, Min, Max, DisplayCalendar and ParsingErrorMessage. The normal InputBase<TValue> / BluentField inherited binding and validation surface remains inherited: Value, ValueChanged, ValueExpression, EditContext, DisplayName, AdditionalAttributes, Class, Style, StartAddon, EndAddon, Size and BindValueEvent. The complete public/inherited CLR inventory separately classifies non-parameter members and implementation-only dependencies.
- No mechanical public parameter or generic-value migration is required. The v3 picker remains a non-modal, named dialog Popover; it does not add aria-modal, background inertness or a focus trap. Calendar/Popover own their respective grid-focus and popup lifecycles.
- Three consumer-visible behavior differences must be retained in migration guidance:
  1. Typed text now observes inclusive Min / Max date bounds, whereas the old 2.x typed parser did not enforce them.
  2. The existing DateClass callback is forwarded to Calendar through the DateTime-to-DateOnly adapter; callback dates are normalized to midnight.
  3. Reversed date bounds (Min.Date > Max.Date) fail fast with ArgumentException rather than producing an unusable range.
- Culture-aware parsing and calendar arithmetic are based on Culture.DateTimeFormat.Calendar, including calendars with 13 months in leap years. Day/Month/Year precision remains year-first (yyyy/MM/dd, yyyy/MM, yyyy), with the active culture's date separator. Nullable empty values remain supported; non-nullable empty values are rejected.
- EndAddon replaces the default calendar trigger. DisplayCalendar=false omits the built-in picker. DateField delegates popup placement/dismissal to the shared non-modal Popover and date-grid navigation/focus to Calendar.
- The canonical 2.x DateField source, package and consumer documentation remain unchanged and authoritative for released 2.x consumers.

## Design and product acceptance

- Authoritative editable design is the owned Bluent v3 Design System, Penpot Page 61: master composition 39bbee31-a6cb-801d-8008-febae0873e1e, selection modes 39bbee31-a6cb-801d-8008-febb41bcbc3a, and keyboard/locale/responsive 39bbee31-a6cb-801d-8008-febb591e6012.
- The three boards have DESIGN APPROVED status in the issue's design decision record. The implementation agent reviewed page-61 anatomy, three selection modes, RTL/year-first text, 13-month culture behavior, bounds, responsive/edge placement, focus and non-modal behavior against source and runtime evidence. This is the delegated agent self-review; no independent human designer or third-party sign-off is claimed.
- The live interactive Component Lab demonstrates all eight DateField specimens, three selection modes, all four supported value/nullability shapes, Small/Medium/Large, StartAddon/EndAddon, typed event timing, inclusive bounds, DateClass, parsing/validation feedback, disabled and native attributes.
- A clean 1440x1200 product-context screenshot from the actual interactive WebAssembly Component Lab is retained with the DaySelect popup open and all eight specimens visible. SHA-256: d7064d7445dd102f0ed97a9cb0b383cae0f838289f8b04909377edec574543e8. This is an agent capture, not a separately approved screenshot baseline.

## Verification and retained evidence

- Current #424 worktree DateField-focused tests: 25/25 passed (Release, no restore).
- Original exact-source PR acceptance: full Release suite 219/219; focused DateField calendar renderer semantics 8/8; Release build 0 warnings / 0 errors.
- DateField real-browser probes on the accepted source: Chrome/WebAssembly 41/41 and production-published InteractiveServer 41/41 (82/82 combined), with Chromium accessibility-tree and selection-grid checks, responsive/theme/RTL/forced-colors-emulation coverage and no browser exceptions.
- Live Component Lab: 290/290; owned browser cleanup 11 created / 0 remaining; acceptance guardrails 12/12; source-linked pilot contract 18/18. The 18/18 figure is the broader Component Lab pilot census, not a complete component count.
- Exact final-head GitHub Actions: 13/13 workflows successful. Real Compatibility Browsers job enumeration for run 46121787543: 30/30 successful. Baseline Release job 140907692006 logs Passed: 219, Failed: 0, Skipped: 0, with solution builds recording 0 warnings / 0 errors.
- Documentation contract: 0 findings; Skill contract: 6 files / 0 errors; Markdown link scan: 257 files. The issue-specific coverage matrix separately classifies runnable examples, inherited parameters, non-parameter public members and implementation-only dependencies.
- Windows High Contrast Black and White were visually checked in Edge with the calendar open; text, boundary and focused-day indicator remained visible. Original disabled state and scheme were restored and verified.
- Targeted Windows Narrator + Chrome speech smoke on the live Component Lab spoke the field label/value, non-modal dialog, 6x7 grid, selected date/date cells, Escape/trigger restoration and ArrowRight from 18 to 19 October. Windows UI Automation independently confirmed the four-direction focus sequence 18 to 19 to 26 to 25 to 18 October.
- NVDA and VoiceOver were not run. This is targeted Narrator/Chrome and UIA evidence, not cross-screen-reader certification or blanket WCAG certification.
- The canonical /components/fields route retains an unrelated NumericField<float> cast/render failure; DateField acceptance used the dedicated fixtures and working interactive /component-lab route. That unrelated issue is out of scope for #438.

## Formal review and decision

- The implementation agent completed source/API, migration, design-parity, renderer, parser/range, browser, focus and accessibility evidence review on the final PR head.
- A formal GitHub COMMENT review records the technical findings. GitHub did not permit the PR-author account to submit an APPROVE vote on its own PR; no independent human approval or reviewer is represented. The maintainer delegated technical review and merge to the implementation agent.
- No blocking correctness, API-compatibility, parser/range, focus/Popover or migration finding remained in the accepted scope. The remaining AT boundary is explicit: NVDA/VoiceOver and broad certification are not claimed.
- PR #569 merged into bluent-v3; Issue #438 is Closed and Project #5 is Done. This closes M125's DateField contribution to Issue #424; it does not close Issue #424 itself.