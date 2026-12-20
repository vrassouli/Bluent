# Issue #666 — AI implementation review

Review type: delegated AI technical review
Branch: v3/issue-666-calendar-jalali-localization
Integration target: bluent-v3
Status: AI review accepted; exact-head hosted CI passed; ready for squash merge into bluent-v3.

## Criteria reviewed

- Confirmed the source of the defect: the Calendar read month/weekday labels and first-weekday ordering directly from Culture.DateTimeFormat, which can return Latin transliterations for fa-IR in browser WebAssembly.
- Added a narrowly gated localization path only when the culture language is Persian and the active calendar is PersianCalendar.
- Confirmed date calculations, month/year transitions, leap-year handling, day counts, Min/Max evaluation, selected values and callback sequencing remain owned by the active Culture.DateTimeFormat.Calendar.
- Confirmed Persian full month labels, full weekday names, compact weekday labels and accessible day names use explicit resources; Persian week presentation is Saturday-first.
- Mirrored resources in the neutral resource file because actual WebAssembly testing showed that an explicitly supplied fa-IR culture may not load the fa-IR satellite assembly. This fallback is only consumed within the Persian/PersianCalendar gate.
- Confirmed non-Persian culture paths are unchanged by source inspection and browser checks for en-US and he-IL.
- No public component API, package dependency, JavaScript behavior or design token was added.
- Inspected the actual Penpot engineering board and recorded its DRAFT status; no human designer sign-off or pixel-diff certification is claimed.

## Verification evidence

See docs/v3/quality/evidence/issue-666/README.md for exact renderer, build, solution-test and browser checks.

The original renderer-only check passed before browser execution exposed the missing neutral-resource fallback. That issue was fixed and then verified in actual Chrome/WebAssembly; this is why the browser evidence is treated as required, not inferred from HtmlRenderer.

## Findings and disposition

- Blocking, resolved: WebAssembly still displayed Latin labels while the server/HtmlRenderer path used resource strings. Fixed by adding neutral resource fallback entries alongside fa-IR resources, then rebuilding and verifying the live WebAssembly culture selector.
- No known remaining blocking source/API regression in the inspected scope.
- Exact-head hosted PR CI: 64 checks total — 57 successful, 7 skipped (unrelated/non-applicable matrix entries), 0 failed and 0 pending. No unresolved PR review threads; GitHub reports the PR merge state as clean.
- Acceptance: delegated AI technical review is complete for this scoped localization defect. The PR is accepted for squash merge into `bluent-v3`; this is not a human review or a stable-release approval.
- Residual verification limits: Calendar-specific local runtime coverage is Chrome Debug WebAssembly; no targeted Edge or production-published InteractiveServer Calendar matrix, native Windows Contrast Themes or spoken screen-reader test; Penpot board remains DRAFT and no pixel-diff or independent human design approval is claimed.
