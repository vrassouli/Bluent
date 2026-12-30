# Issue #438 — DateField retained migration and acceptance evidence

## GitHub integration

- Issue #438: Closed; GitHub Project #5 Status: Done.
- PR #569 merged into bluent-v3 on 2026-11-28 at 07:43:50 UTC.
- Final PR head: faba12095f9339a513996d50779b268e676b3e53.
- Merge commit: 3107b0396c0213319e5ca68957d27de0a3e3dd06.
- Exact-head CI: 13/13 workflows successful.
- Real Compatibility Browsers workflow: 30/30 jobs successful. An older PR description mentions 32/32; the final workflow-run job enumeration returns 30 completed jobs, all successful.
- Hosted Release suite: 219/219 passed, 0 failed / 0 skipped; build: 0 warnings / 0 errors.

## Source/API and migration evidence

- Complete public API and acceptance matrix: BLUENT-DATEFIELD-PUBLIC-API-COVERAGE-2026-11-28.md. It records direct DateField parameters, inherited InputBase/BluentField members, non-parameter public members, runnable samples, parser/range tests, culture coverage and non-interactive classifications.
- Parity and 2.x-to-v3 migration review: BLUENT-DATEFIELD-PARITY-MIGRATION-REVIEW-2026-11-26.md. It compares source and records typed inclusive bounds, DateClass propagation and reversed-bound rejection.
- Canonical v3 DateField implementation record: docs/v3/components/date-field.md. Released consumers continue using docs/components/date-field.md.
- Task Skill: .agents/skills/bluent-v3-datefield/SKILL.md.

## Browser/runtime and design assets

- Current-source WebAssembly captures and report: BLUENT-DATEFIELD-CURRENT-SOURCE-2026-11-28/.
- Production InteractiveServer captures and report: BLUENT-DATEFIELD-INTERACTIVESERVER-2026-11-28/.
- Four exact-source JSON reports: BLUENT-DATEFIELD-CHROME-WEBASSEMBLY.json, BLUENT-DATEFIELD-CHROME-INTERACTIVESERVER.json, BLUENT-DATEFIELD-EDGE-WEBASSEMBLY.json and BLUENT-DATEFIELD-EDGE-INTERACTIVESERVER.json.
- Responsive, RTL, theme, forced-colors-emulation and reduced-motion evidence: BLUENT-DATEFIELD-VISUAL/ and BLUENT-DATEFIELD-VISUAL.json.
- Product-context image: BLUENT-DATEFIELD-PRODUCT-CONTEXT-2026-11-28.png; capture metadata and hash: BLUENT-DATEFIELD-PRODUCT-CONTEXT-2026-11-28.md.
- Owned editable Penpot design: Bluent v3 Design System, Page 61, boards 39bbee31-a6cb-801d-8008-febae0873e1e, 39bbee31-a6cb-801d-8008-febb41bcbc3a and 39bbee31-a6cb-801d-8008-febb591e6012.

## Native accessibility evidence and limitations

- Windows Narrator Speech Recap and UI Automation transcript: BLUENT-DATEFIELD-NARRATOR-SPEECH-2026-11-28.md. Actual Windows Narrator + Chrome spoke the field label/value, non-modal dialog, grid, selected date, Escape/focus return and ArrowRight feedback; UIA verified the four-direction day-focus sequence.
- Windows High Contrast Black/White visual checks were performed with the calendar open; the original OS state was restored and verified.
- NVDA and VoiceOver were not run. This evidence is not cross-screen-reader certification, human listening sign-off or blanket WCAG certification.
- The /components/fields NumericField float cast issue is unrelated; DateField acceptance used dedicated fixtures and /component-lab.

## Verified results

| Gate | Result |
| --- | ---: |
| Final PR-head hosted workflows | 13/13 success |
| Real Compatibility Browsers jobs | 30/30 success |
| Hosted full Release tests | 219/219 |
| Hosted Release build | 0 warnings / 0 errors |
| DateField Chrome/WebAssembly | 41/41 |
| DateField production InteractiveServer | 41/41 |
| DateField probes combined | 82/82 |
| Component Lab live run | 290/290 |
| Component Lab cleanup | 11 created / 0 remaining |
| Acceptance guardrails | 12/12 |
| Current #424 worktree DateField-focused tests | 25/25 |

The historical 140/140 browser matrix predates the final API/binding refinements and is not represented as exact-source evidence. The 82/82 pair above is the accepted current-source set.

Full acceptance review: docs/v3/quality/reviews/issue-438.md.