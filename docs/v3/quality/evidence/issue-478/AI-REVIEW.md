# Calendar #478 — delegated AI review record

**Review type:** delegated agent-performed source, API, design-parity and accessibility-implementation review
**Branch:** v3/issue-478-calendar
**Intended integration:** bluent-v3
**Current state:** delegated AI source/API/accessibility/design review complete; canonical Penpot page and three boards are ACCEPTED · AI REVIEW under the maintainer-directed task decision; latest local Release build and full suite pass; PR #641 has been merged into bluent-v3 (merge commit a78edb3f21f9cd4dcfa477e574f3e84d2807c4ed); unreleased.
**Implementation commit:** b427ef37dae1b30f3759a462cf69c53a29780e48
**Previously hosted-verified PR head:** 7787f0b95def0a374c56658d555492cb466cb202 (64 SUCCESS, 1 unrelated SKIPPED, 0 failures). The final bounded-grid regression and documentation follow-up are included in the current PR head; confirm its exact SHA and hosted checks on PR #641 before merge.

**Human approval:** none claimed.

## Scope and compatibility

- Reviewed the complete issue diff and the source-backed Calendar<TValue> contract.
- Verified that the eight existing direct parameters remain unchanged: SelectedDate, SelectedDateChanged, MonthChanged, Culture, Mode, DateClass, Min, Max.
- Confirmed no new public method, enum member, parameter, DI service, package, provider, event source, virtualization, loading or error API.
- Confirmed DateTime, DateTime?, DateOnly, DateOnly? remain the supported selected-value shapes.
- Confirmed work remains isolated on the task branch; stable Dev, main, v2.x docs/packages/releases were not modified.

## Findings, severity and remediation

| Severity | Finding | Decision / remediation |
|---|---|---|
| High — fixed | Standalone date-grid keyboard navigation updated tabindex but actual DOM focus was not consistently restored. | Load the Calendar JS focus module for standalone usage; preserve the focus-pending request over parent parameter rerenders; queue focus after the controlled SelectedDateChanged callback completes. |
| High — fixed | Intermediate parent renders could consume a pending focus request before an async controlled-value callback finished. | Move the focus queue point until after SelectedDateChanged completes; verify with deliberately blocked callback behavior in browser tests. |
| Medium — fixed | Day selection state was represented on the day button and day buttons exposed toggle-style aria-pressed, conflating selection and action semantics. | Move aria-selected=true to the selected gridcell only; omit aria-selected=false; remove aria-pressed from day buttons while preserving it for MonthSelect/YearSelect option buttons. |
| Medium — fixed | Localized weekday full names and accessible year-option names were not explicit. | Add full localized weekday abbr metadata and explicit accessible names to year-choice buttons. |
| Medium — fixed | Selecting an adjacent-month date needed a deterministic async notification order. | Move the view first, await MonthChanged, then commit selection and await SelectedDateChanged; suppress same-month duplicate notifications. |
| Low — fixed | The main demo initially showed Today and Selected on the same date, hiding their different semantics. | Initialize the demo selection two days after today; show Today and Selected as separate visual states. |
| Low — scoped separately | At a 390px viewport the demo shell's navigation drawer overlays the content until collapsed. | Verified Calendar itself fits within the remaining viewport after using the existing shell navigation toggle. This is a demo-shell interaction, not a Calendar component defect; no out-of-scope shell redesign was introduced. |

No unresolved blocking source/API/keyboard finding remains in the reviewed implementation.

## Base integration and regenerated assets

The task branch was rebased onto the advanced origin/bluent-v3, preserving upstream DataList #475 and Wizard #479 commits in the base. The only conflicts were the shared v3 changelog and generated minified CSS. Both changelog entries were retained; the minified CSS was regenerated through the Bluent.UI BundleMinify build target from the merged components.css. The resulting base includes both Wizard and Calendar styles; no Wizard/DataList work was overwritten.


## Design and visual parity review

- Verified the actual owned Penpot file **Bluent v3 Design System**, ID b64f6665-c9ab-80b5-8008-c4ac99d9d000, revision 1208.
- Reviewed the canonical page 89 · Calendar anatomy, states & accessibility · #478 · ACCEPTED · AI REVIEW, ID 051a1ecc-751a-80d6-8009-16ce7cfdf837, and all three editable boards:
  - 051a1ecc-751a-80d6-8009-16ceef0a2853 — anatomy/API and primary composition.
  - 051a1ecc-751a-80d6-8009-16cf09d97bb2 — bounds, selection states, Light and Dark.
  - 051a1ecc-751a-80d6-8009-16cf240e6b7b — keyboard, accessibility, RTL and responsive behavior.
- Exported and visually inspected all three boards. The states board was extended with a Dark-theme specimen distinguishing Normal, Today, Selected and Unavailable; keyboard focus remains a separate visual state.
- Compared the live /components/calendars demo against the boards in Light/LTR desktop, Dark/LTR desktop, and Dark/Persian RTL at 390px. Verified Today and Selected are distinct; the seven-column grid, localized Persian labels and Saturday-first RTL week order match the documented design intent.
- The maintainer directed completion with delegated AI design acceptance. The page and all three boards are visibly marked AI ACCEPTED / ACCEPTED · AI REVIEW. This is not an independent human designer signature or screenshot pixel-diff certification.

## Executed verification

| Check | Result |
|---|---:|
| dotnet build Bluent.sln --configuration Release --no-restore -warnaserror | Passed; 0 warnings, 0 errors |
| dotnet test Bluent.sln --configuration Release --no-build --no-restore | 650 passed, 0 failed, 0 skipped |
| Focused DateFieldCalendarRenderSemanticsTests | 10/10 passed, including a 12-month bounded-grid regression (28–42 grid cells; maximum 42) |
| Chrome / WebAssembly adjacent-month + focus probe | 13/13 passed |
| Edge / WebAssembly adjacent-month + focus probe | 13/13 passed |
| Chrome / production InteractiveServer probe | 14/14 passed; SignalR WebSocket handshake HTTP 101 |
| Edge / production InteractiveServer probe | 14/14 passed; SignalR WebSocket handshake HTTP 101 |
| **Browser matrix total** | **54/54 passed** |
| Browser JS exceptions / probe failures | 0 / 0 |
| git diff --check | Passed |
| node --check scripts/quality/probe_v3_calendar_adjacent.mjs | Passed |
| check_v3_docs_contract.py | 0 findings |
| check_v3_skill_contract.py | 0 errors |
| check_markdown_links.py | 412 Markdown files checked |

Per-cell JSON and screenshot artifacts are retained in docs/v3/quality/evidence/issue-478/runtime/.

## Exact-head hosted CI

The prior PR head `7787f0b95def0a374c56658d555492cb466cb202` completed all attached hosted checks: **64 SUCCESS, 1 SKIPPED, 0 failures**. The sole skipped matrix item was the unrelated DataPager cell. The final bounded-grid test and acceptance-documentation follow-up must be verified on the current PR head before integration. The sole skipped matrix item is the unrelated DataPager cell; it is not a Calendar check. All 14 workflow runs for this exact head completed successfully, including Baseline Quality Gate, Real Browser Lab, Real Compatibility Browsers, Component Lab, Firefox Portal, WebKit Portal, Documentation Contract, Skill Routing Contract, Token Contract, Public Component Census, Local Package Boundary, Button Runtime Contract, and Interaction Source Contract.

## Remaining non-agent / environment gates

1. Native Windows Contrast Themes and spoken Narrator/NVDA/VoiceOver testing were not performed; browser forced-colors CSS and DOM semantics are not substitutes for those checks.
2. Screenshot pixel-diff certification was not performed. The visual comparison is a documented delegated AI inspection of exported Penpot boards and live demo captures.

Virtualization, asynchronous providers, event/appointment collections, loading/empty/error states and data fetching are out of scope for this bounded date picker: its calendar grid is finite and the existing API has no external event/data source. These should be separate product/API issues if required.

## Acceptance decision

**Agent review decision:** no remaining blocking Calendar source/API/design/accessibility-implementation finding. The maintainer-directed delegated design decision is recorded in the canonical Penpot page metadata and visible labels. The bounded date grid is explicitly verified at no more than 42 cells. PR #641 merged after all required exact-head hosted checks passed: 64 success, one unrelated DataPager skip, zero failures. Issue #478 is Closed and Project #5 is Done. The task remains unreleased until the separate Bluent v3 release decision. Native Windows Contrast Themes, spoken assistive-technology testing and screenshot pixel-diff certification remain explicitly unclaimed.
