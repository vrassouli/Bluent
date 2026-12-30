# Bluent v3 DateField — #438 task handoff

> **Merged and complete:** PR #569 is integrated into bluent-v3; Issue #438 is closed / Project #5 Done. The v3 component remains unreleased. The released 2.x DateField API and consumer guidance remain authoritative for shipped packages.

## Source of truth

1. [Canonical DateField v3 record](../../../docs/v3/components/date-field.md) for current API, examples and evidence limits.
2. [Issue #438](https://github.com/vrassouli/Bluent/issues/438) for scope and acceptance criteria.
3. Owned Penpot file **Bluent v3 Design System**, file `b64f6665-c9ab-80b5-8008-c4ac99d9d000`, page 61 `39bbee31-a6cb-801d-8008-feba6ea9ebf9`; boards `39bbee31-a6cb-801d-8008-febae0873e1e`, `39bbee31-a6cb-801d-8008-febb41bcbc3a`, `39bbee31-a6cb-801d-8008-febb591e6012`. Design direction is approved. Agent parity self-review on 2026-11-27 found no concrete visual or placement defect; screenshot captures remain evidence, not an approved baseline.
4. Source: `src/Bluent.UI/Components/DateFieldComponent/` and `src/Bluent.UI/Components/CalendarComponent/`.
5. Demo: `/components/fields` and interactive `/component-lab`; the DateField Component Lab sample now covers all modes, DateTime/DateOnly values, Small/Medium/Large sizes, StartAddon/EndAddon composition, bounds, DateClass, parser feedback and disabled state. Isolated QA fixtures: `/compatibility/datefield-probe` (WebAssembly) and `/compatibility/datefield-server` (InteractiveServer).
6. [Migration impact ledger](../../../docs/v3/design/MIGRATION-IMPACT-LEDGER.md), [v3 component router](../bluent-v3/COMPONENT-ROUTER.md), and the [2.x consumer reference](../../../docs/components/date-field.md).

## Source-backed contract

- `DateField<TValue>` supports `DateTime`, `DateTime?`, `DateOnly` and `DateOnly?`, and inherits typed binding and `EditContext` validation from `InputBase<TValue>`.
- `Mode` supports `DaySelect` (default), `MonthSelect` and `YearSelect`. The text is year-first (`yyyy/MM/dd`, `yyyy/MM` or `yyyy`), with the active culture's date separator.
- `Culture` controls date formatting and calendar behavior, including calendars with 13 months in leap years. `Min` and `Max` are inclusive and apply to typed input and picker selection.
- A supplied `EndAddon` replaces the default calendar picker. Consumer code supplies the associated label and supporting text.
- Preserve the non-modal Popover dialog and current heading relationship. Anchor it bottom-start without an arrow; let the shared Popover flip and shift within viewport bounds. Do not add a custom calendar popup or assume Fluent React/Web Components DOM or popup-pixel parity.

## Keyboard, focus and direction

- The month grid exposes one selected eligible day in the tab sequence; arrow keys move day focus.
- DateField MonthSelect and YearSelect grids render three columns; ArrowUp/ArrowDown move focus by three options. The shared standalone Calendar retains its four-column movement.
- Escape closes the calendar and restores trigger focus. Tab exits naturally without a focus trap.
- Keep date segments left-to-right while the surrounding field and messages follow host direction.
- DOM assertions and rendered ARIA attributes do not establish spoken screen-reader output or accessibility certification.

## Verification checkpoint

- Earlier local Chrome/Edge × WebAssembly/InteractiveServer matrix: **140/140** checks (35/35 per cell) on the source revision before the latest API-surface and binding-cascade refinements. Four per-cell reports are retained; this is historical evidence, not an exact-source matrix.
- Optional Chrome/WebAssembly responsive and popup run: **33/33** checks, including 320/390px Light/Dark LTR/RTL geometry, browser-emulated forced colors and reduced motion, a bottom-right RTL edge-popover case, an arrow-free popup with no horizontal overflow, settled animations, previous/next arrow directions, three-column MonthSelect/YearSelect layouts and three-option ArrowUp/ArrowDown movement; seven screenshot captures and the report are retained in docs/v3/quality/evidence/BLUENT-DATEFIELD-VISUAL/. Browser emulation is not native OS high-contrast verification.
- Native Windows High Contrast Black and White were visually checked in Edge with the calendar open. Text, boundary and focused-day indicator remained visible. The original disabled state and scheme were restored and verified. This is local visual evidence only.
- The duplicate visible heading was fixed with a scoped .sr-only rule in _calendar.scss, then regenerated into components.css and the shipped minified CSS. The live fixture now shows a single visible month title; this does not establish page 61 parity.
- Local migration review found no mechanical public API migration. V3 now rejects manually typed dates outside inclusive Min/Max and forwards existing DateClass callbacks. See [the parity/migration review](../../../docs/v3/quality/evidence/BLUENT-DATEFIELD-PARITY-MIGRATION-REVIEW-2026-11-26.md).
- Full Release build/test totals and focused test evidence are in the canonical record; do not repeat them without a reason.
- Use node scripts/quality/probe_v3_datefield.mjs <origin> with BLUENT_DATEFIELD_ROUTE and BLUENT_DATEFIELD_RENDER_MODE set for InteractiveServer runs. For the local demo host, include its /Bluent base path in the origin because the probe appends the fixture route directly. Set BLUENT_DATEFIELD_SELECTION_GRID_CHECK=1 to include the six DateField month/year grid checks.

- Earlier source checkpoint on 2026-11-27: Release build 0 warnings/errors, tests 219/219 and the DateField probe 35/35. This historical single-cell run is superseded by the 2026-11-28 current-source two-render-mode verification below.
## Agent self-review and acceptance boundary (historical)

Agent source, migration and page-61 self-review completed on 2026-11-27 at the verified source head. The user directed that no human reviewer be involved. The review used the three approved Penpot boards, current source, the 2.x source on `origin/Dev`, retained runtime captures, Fluent 2 accessibility/Popover guidance and WAI-ARIA APG grid guidance. No concrete visual, placement, public-contract or migration gap emerged. See the [parity and migration review](../../../docs/v3/quality/evidence/BLUENT-DATEFIELD-PARITY-MIGRATION-REVIEW-2026-11-26.md). This is an agent self-review, not a separate human approval.

The viewport-constrained 360 × 396 fixture popup uses vertical scrolling without horizontal overflow; this aligns with Fluent Popover guidance for constrained surfaces. A clean product-context screenshot is now retained from the actual interactive /component-lab route, with the DaySelect calendar open and all eight DateField pilot specimens visible; see the capture metadata at ../../../docs/v3/quality/evidence/BLUENT-DATEFIELD-PRODUCT-CONTEXT-2026-11-28.md. It is an agent capture, not separate human approval. The canonical /components/fields showcase still has an unrelated NumericField<float> cast failure.

A targeted Windows Narrator + Chrome spoken-output smoke is documented at ../../../docs/v3/quality/evidence/BLUENT-DATEFIELD-NARRATOR-SPEECH-2026-11-28.md: Narrator announced the non-modal October 2026 dialog, 6×7 grid, selected date and visible date cells; after Escape it announced the collapsed Choose a date trigger, and UIA confirmed focus returned. Narrator spoke the focused DaySelect field label/value (Day selection (DateTime), 2026/10/18) and captured ArrowRight moving focus from 18 to 19 October. UIA verified the four-direction sequence 18→19→26→25→18. NVDA and VoiceOver were not run. Chromium AX and UIA snapshots alone are not speech evidence. Native Windows High Contrast Black/White visual checks passed locally and settings were restored.

## Current-source verification — 2026-11-28

- Release solution build: 0 warnings / 0 errors; complete Release suite: 219/219.
- Current isolated DateField Chrome runs: WebAssembly 41/41 and production-published InteractiveServer 41/41 (82/82 combined), with Chromium AX-tree and selection-grid checks, no browser exceptions, and responsive/theme/RTL/forced-colors-emulation coverage. Twelve fixture captures are retained under docs/v3/quality/evidence/BLUENT-DATEFIELD-CURRENT-SOURCE-2026-11-28/ and BLUENT-DATEFIELD-INTERACTIVESERVER-2026-11-28/; their READMEs describe scope and limitations.
- Component Lab contract PASS (18/18 source-linked pilot families); live Chrome/WebAssembly Component Lab 290/290; owned browser cleanup 11/0; regression acceptance 12/12.
- Docs contract 0 findings; Skills contract 6 reviewed files / 0 errors; Markdown link scan 257 files.
- These local results are complemented by exact-head hosted CI on 36dea74a043d5b63e11f1506ccf75c5e95fc36cf: 13/13 workflows passed after retrying the transient NumericField / Chrome / Server forced-colors job. The product-context and Narrator evidence follow-up is included in commit 84e5bd08b1cd516faa6936e90d320260adc43836; exact-head hosted CI passed 13/13.
- No human reviewer is claimed, consistent with the user's instruction. A targeted Narrator/Chrome smoke confirms field label/value, popup open-close speech and ArrowRight spoken date-change feedback. UIA confirms the complete four-direction day-focus sequence. NVDA and VoiceOver remain untested; this is not cross-screen-reader certification. The component remains unreleased and the 2.x consumer reference remains authoritative for shipped packages.


## Pre-merge acceptance checkpoint — 2026-11-28 (historical)

The earlier review-ready checkpoint and its exact-head review comment were superseded by the final merge. At that checkpoint the component had complete API inventory, design parity self-review, 219/219 Release tests, 82/82 DateField browser probes, 290/290 Component Lab assertions, 12/12 acceptance guardrails, 13/13 hosted workflows on the then-current exact head, and targeted Narrator/UIA evidence. The remaining items at that time were the final status-only head CI and integration; both were subsequently completed as recorded below.

## Final integration closeout — 2026-11-28

- Issue #438 is Closed; GitHub Project #5 Status is Done.
- PR #569 merged into bluent-v3 on 2026-11-28 at 07:43:50 UTC.
- Final PR head: faba12095f9339a513996d50779b268e676b3e53.
- Merge commit: 3107b0396c0213319e5ca68957d27de0a3e3dd06.
- Exact final-head hosted workflows: 13/13 successful. Real Compatibility Browsers run: 30/30 enumerated jobs successful. An older PR body says 32/32; the final run job listing contains 30 successful jobs.
- Hosted Release validation: 219/219 full solution tests, 0 failed / 0 skipped; Release build 0 warnings / 0 errors.
- Current #424 worktree DateField-filtered tests: 25/25. Accepted local DateField probes: Chrome/WebAssembly 41/41 and production-published InteractiveServer 41/41 (82/82); Component Lab 290/290; acceptance guardrails 12/12; owned browser cleanup 11/0.
- Design and implementation self-review on the three editable Penpot Page 61 boards is recorded. No independent human design signature or reviewer approval is claimed.
- Native Windows High Contrast Black/White visual checks and targeted Windows Narrator + Chrome spoken-output / UIA keyboard-focus evidence are recorded. NVDA and VoiceOver were not run; do not claim cross-screen-reader or blanket WCAG certification.
- The canonical /components/fields NumericField<float> cast/render issue is unrelated; DateField acceptance used isolated fixtures and the interactive Component Lab.
- Full review: ../../../docs/v3/quality/reviews/issue-438.md. Consolidated evidence: ../../../docs/v3/quality/evidence/issue-438/README.md.
- This is integrated unreleased v3 work. The existing 2.x DateField reference and package remain authoritative for released consumers; no Dev/main/stable/NuGet/release/deployment change was part of #438.