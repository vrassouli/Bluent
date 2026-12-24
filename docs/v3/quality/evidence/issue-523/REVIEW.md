# Issue #523 — delegated AI review and acceptance record

AI-performed engineering, design and accessibility review · PR #689 merged into `bluent-v3` · Issue #523 closed / Project #5 Done · final head `ecd62976617901488e30e8bc13d4ff47b44c341e` · merge `24cded29cbc7db182905406aeb7330c0d05c545c`.

## Review scope and decision

Reviewed the #523 working tree against the current Tab and TabList source, parent issue #465, Fluent 2/WAI-ARIA adaptations, theme tokens, Bluent architecture, source-backed API, Penpot assets, tests, builds, demo and v3 documentation.

**Decision: no blocking source-level finding remains; implementation, delegated AI review, exact-head hosted CI and retained evidence are complete. PR #689 is merged into `bluent-v3`, Issue #523 is closed and Project #5 Status is `Done`.** This is an AI-performed review, not human or designer sign-off or stable release approval.

- Branch: v3/issue-523-tab
- Target: bluent-v3
- Dependencies: #411's shared semantics gap was addressed by #465 and accepted through PR #615.
- Exact implementation SHA reviewed: `9bcbd392a149cc0d59f89ef34c90c9ce818a1d0f`. The review record is committed in the following evidence-only commit.

## Criteria reviewed

| Area | Result | Evidence |
|---|---|---|
| Public API | Pass. Existing 11 direct parameters and inherited common/Tooltip surface retained. No new Disabled, Selected, Active, TabIndex, Label, Brand, appearance or size API. | TabContractTests.cs; docs/v3/components/tab.md |
| Ownership | Pass. Tab remains a declarative child; selection, ARIA, keyboard, focus, disabled skipping and overflow remain parent-owned by TabList. | TAB-DESIGN-AND-API-CONTRACT.md; source review |
| Semantics | Pass. Panel tabs render buttons; Href uses native anchors; empty ChildContent creates no panel relationship. | Renderer tests |
| Composition | Pass. Actions remain siblings, not interactive descendants; attributes and content slots forward correctly. | Renderer tests |
| Disabled | Pass. Native disabled forwards and TabList removes it from roving focus. | Renderer test |
| Lifecycle | Pass. No new child-local global listener, JS module, keyboard manager or service. Removed an unused private Guid field. | Source diff |
| Visual system | Pass at source-contract level. Shared TabList styles/tokens reused. Light/dark, selected, hover, pressed, focus-visible, disabled, RTL and overflow covered. | _tab-list.scss; Penpot page 113 |
| Brand | Pass. Theme-inherited semantic tokens used; Default, Excel, PowerApps and Teams source CSS values checked in Light/Dark. No child brand API. | chrome-wasm-brand-theme-report.json |
| Responsive/input | Pass within manual Chrome scope: 390px without horizontal document overflow; ArrowRight moves focus without activation; Enter activates; touchStart/touchEnd selects Activity. | Runtime report and mobile screenshot |
| Theme/direction/motion | Pass within Chrome. Actual Dark/RTL switches activated; TabList direction becomes RTL; reduced motion gives 0s transition/animation. | Runtime report |
| Forced colors | Pass within Chromium emulation: Tab-key navigation exposes focus-visible and a 2px system Highlight-mapped outline. | Forced-colors screenshot/report |
| Docs/Skills/migration | Pass. v3 child reference, parent cross-link, design contract, inventory, task Skill, router, indexes, M94 and evidence added; 2.x reference untouched. | Quality gates |

## Verification results

- Focused Tab + TabList renderer tests: 15/15 passed (7 dedicated Tab contract tests plus the existing parent suite).
- Full solution tests on original pre-#524 base: 864/864 passed.
- Full solution Release build: 0 warnings, 0 errors.
- Demo.Pages Release, Demo WebAssembly Debug and Demo.SSR Release builds: 0 warnings, 0 errors.
- TypeScript build passed.
- SCSS build passed with existing Sass/Bootstrap deprecation warnings only.
- v3 docs contract: 0 findings.
- Skill contract: 7 task Skills checked, 0 findings.
- Markdown links on original pre-#524 base: 537 files, 0 broken local links.
- Public inventory: 66/66 passed.
- git diff --check passed.
- Manual Chrome CDP checks: no runtime/console errors or failed application HTTP responses in the retained report.

## Findings and remediation

| Severity | Finding | Action |
|---|---|---|
| None — blocking | No source/API/architecture blocking defect found in reviewed scope. | None required. |
| Informational | Experimental standalone probe could not load its temporary WASM host's blazor.boot.json (404). | Incomplete probe and error artifact removed; not counted as evidence. Manual CDP checks used the actual Development WebAssembly host. |
| Informational | SCSS build emits pre-existing Sass/Bootstrap deprecation warnings. | No unrelated Bootstrap migration mixed into #523. |
| External acceptance | No human designer sign-off, native OS contrast session or spoken screen-reader acceptance is claimed. | These remain explicitly disclosed limitations; they are not represented as completed tests. |

## Hosted PR CI follow-up (2026-12-17)

- Exact PR head: `a56b0535a37f7e1756018464d0e0353b63a8d97c`; merge-base compatibility host commit: `29cd9978271056bb924ef9cc94460871c10ebf3d`.
- All 12 workflow runs for the PR head completed successfully. The compatibility workflow has no failed jobs in its latest attempt; Chrome / Server final job `154078890164` passed **101/101 checks, 0 errors**.
- An earlier attempt on a newer hosted runner image failed in shared Blazor Server compatibility checks; a targeted rerun of the same merge commit on the older runner image passed completely. This correlates the failure with runner-image/browser environment variation, but does not isolate Chrome as the sole cause. No #523 product source change was needed.
- The CI follow-up is documented in PR #689 conversation comment `7785186116`.

## Post-rebase validation (2026-12-17)

- Task branch rebased onto `bluent-v3` commit `708b167977e213061b40e647a85e2b592c04c5de` (#524 ListItem); the Tab migration entry was preserved alongside the ListItem ledger entry.
- Exact rebased head before this evidence update: `30c06ca09c7d8860d5e47b44ea90d8508c3f18a0`.
- Rebuilt combined SCSS and minified component CSS; Bluent.UI Release build passed with 0 warnings/errors. Full solution Release build passed with 0 warnings/errors; full solution tests passed **879/879**.
- TypeScript build passed; docs contract 0 findings; Skill contract 7 reviewed files / 0 errors; Markdown links 540 files / 0 broken; `git diff --check` passed.
- Historical pre-final-merge status: CI had not yet completed when this earlier subsection was authored; the final PR #689 head subsequently passed **64 checks, 4 conditional skips, 0 failures**.

## Remaining evidence limitations

- Chromium forced-colors emulation is not native Windows Contrast Themes.
- No spoken Narrator, NVDA or VoiceOver acceptance session.
- No human designer sign-off, independent reviewer approval or pixel-diff certification; Penpot assets are AI-authored editable engineering proposals.
- Browser verification is manual Chrome/CDP, not an Edge × production-published InteractiveServer matrix.
- No merge, NuGet publish, tag or deployment is authorized.

## Release boundary

Keep the PR targeted to bluent-v3. Do not merge into Dev, main or any 2.x release branch; do not publish or deploy. Keep Project #5 at Review only while a reviewable PR and evidence are available; move to Done only after accepted merge into bluent-v3.

## Current-head CI harness investigation and correction (2026-12-17)

The rebased task head's `Bluent v3 Real Compatibility Browsers` workflow failed only in the shared `Edge / Server` job. A targeted retry also failed in the generic first Button callback probe, before the probe reached Tab-specific checks. The failure was not reproduced in the locally published InteractiveServer host: the Button callback and TextField two-way binding worked there.

Source inspection found a readiness race in `scripts/quality/probe_v3_compatibility_runtime.mjs`: it treated server-rendered prerender markup as proof that the InteractiveServer circuit / WebAssembly renderer was ready, and retried synthetic `HTMLElement.click()` before checking the existing interactive marker. `CompatibilityProbe.razor` already sets `data-bluent-compatibility-interactive="true"` after first `OnAfterRenderAsync`; the probe now waits for that marker. It scrolls the exact Button into view, validates `elementFromPoint` resolves to that Button, performs one trusted CDP pointer click and asserts exactly one trusted click + one state increment. The quality contract now has two fail-closed negative tests for missing readiness and missing trusted pointer evidence. No Tab product API or implementation source changed as a result.

Corrected local validation:

- Tab + TabList renderer tests: **15/15**.
- Full Release solution build: **0 warnings / 0 errors**.
- Full solution tests: **879/879**.
- Quality-gate contract: **56/56**, including the two new negative tests.
- Docs contract: **0 findings**; Skills contract: **7 files / 0 errors**; Markdown links: **540 / 0 broken**.
- TypeScript and SCSS builds passed; whitespace check passed.
- Actual Chrome / InteractiveServer compatibility probe: **81/81, 0 errors**.
- Actual Chrome / WebAssembly compatibility probe: **81/81, 0 errors**.
- Dedicated TabList browser probe: **35/35, 0 failures**. The probe used the actual `/components/tablists` local WebAssembly route and real CDP pointer interactions; evidence was directed to `/tmp` so the parent #465 tracked evidence was not changed.

The two 81-check local compatibility runs omitted only the Windows-specific persisted-site-zoom cleanup segment; GitHub's Windows matrix remains responsible for that native subtest and Edge. Local macOS forced-colors emulation is not native Windows Contrast Themes or spoken AT. No independent human review or designer sign-off is claimed.

**Decision:** no Tab implementation blocker was found. The shared compatibility harness race has been corrected and verified locally in both renderer modes. Historical pre-final-merge statement superseded by final PR #689 hosted matrix (**64 success / 4 conditional skips / 0 failures**). This remains an AI-performed review, not maintainer merge approval.

## Post-CardPreview base rebase and verification (2026-12-17)

The task branch was rebased onto the latest integration base containing CardPreview #515 (`06f0fde2580ddfa9cfce50d19888305c192b06ca`), preserving the existing ListItem #524 base and CardPreview additions. Resolve the shared docs/index conflicts by retaining both component entries. The migration ledger uses M93 for CardPreview and M94 for Tab. The combined SCSS and packaged minified CSS were regenerated via the standard Bluent.UI build pipeline; both `.bui-tab-list` (115 minified selector matches) and `.card-preview` (9 matches) are present in the shipped asset.

Verified against source head `fb25e3a8ad1206985fb9123985414875ebb0c31f`:

- Focused Tab + TabList renderer tests **15/15**.
- Full Release solution build **0 warnings / 0 errors**.
- Full Release solution tests **891/891**.
- Quality contract regression suite **56/56**; docs contract **0 findings**; Skills contract **7 files / 0 errors**; Markdown links **545 / 0 broken**; public inventory **66/66**.
- TypeScript, SCSS and `git diff --check` passed.
- Dedicated TabList real-browser probe rerun after this rebase in Chrome/WebAssembly: **35/35 assertions, 0 failures**, against the actual `/components/tablists` route; retained JSON evidence is under `/tmp/bluent-523-tablist-runtime-rebased` (temporary probe script removed).
- The preceding code head `a071875cd4acf0e1789534eaa8d755edceab2fb9` passed the full hosted Compatibility Browsers matrix (30 jobs; 26 success, four documented skips, zero failures). That success confirms the readiness-race correction but is not substituted for fresh CI on the new CardPreview-rebased head.

No Tab source/API regression was identified during this rebase. Remaining external limitations are unchanged: there is no human designer sign-off, native OS contrast session or spoken AT session. Historical pre-final-merge statement superseded by exact final PR #689 checks (**64 success / 4 conditional skips / 0 failures**).


## Post-ActionCardGroup #525 integration rebase (2026-12-17)

The exact task branch was rebased onto current `bluent-v3` commit `f3078dc6` after ActionCardGroup #525 integrated. The rebase initially exposed two expected documentation-only conflicts: `docs/v3/README.md` and `docs/v3/design/MIGRATION-IMPACT-LEDGER.md`. Both resolutions retain the full ActionCardGroup #525 entry and the Tab #523 entry. The migration ledger now assigns ActionCardGroup **M94** and Tab **M95**. The Tab API/source did not need a behavior change; the only generated asset refreshed after the combined Sass build was the shipped minified stylesheet.

Reviewed source tree: `b0bcd27f` (before the final evidence-only update). Post-rebase verification: focused Tab + TabList **15/15**; full Release build **0 warnings / 0 errors**; full solution tests **895/895**; quality-contract tests **56/56**; docs **0 findings**; Skills **7 reviewed / 0 errors**; Markdown links **550 / 0 broken**; public inventory **66/66**; inventory regression tests **20/20**; regenerated combined CSS contains TabList, CardPreview and ActionCardGroup styles; `git diff --check` passed.

This is the delegated AI review and acceptance record, not a human designer signature or maintainer-authored review. Exact-head hosted CI completed successfully on final PR #689 head (**64 success / 4 conditional skips / 0 failures**); PR #689 has since merged. Native Windows Contrast Themes, independent human designer sign-off and spoken Narrator/NVDA/VoiceOver acceptance remain unclaimed. No Dev/main merge, NuGet publish, tag or deployment is part of this issue.


## Final base refresh after ActionCardGroup closeout (2026-12-17)

Rebased onto the `bluent-v3` closeout commit `856426939ca264f06a29a2106b499039465bf19a` from PR #693. The shared `docs/v3/README.md` conflict was resolved by preserving the closed/Done ActionCardGroup #525 record and the Tab #523 entry. Migration order remains ActionCardGroup M94, Tab M95. This update only adds the later integration-base documentation; Tab product source and its 11-parameter API were unchanged.

Exact task source head: `d0944f7fae6d7aa142cd313fb6f4447fa40f5564`. Verification: Tab + TabList **15/15**; full Release build **0 warnings / 0 errors**; full solution tests **895/895**; quality contract **56/56**; docs **0 findings**; Skills **7 files / 0 errors**; Markdown **550 files / 0 broken**; API inventory **66/66**; inventory tests **20/20**; SCSS build passed; `git diff --check` passed. The combined stylesheet remains generated from sources and includes TabList, CardPreview and ActionCardGroup rules.

This is an AI-performed technical/design/accessibility review, not a human design approval or formal human reviewer sign-off. Fresh exact-head hosted CI remains the final automated gate. Native Windows Contrast Themes and spoken Narrator/NVDA/VoiceOver sessions were not performed and are not claimed.

## Post-merge reconciliation (2026-12-23)

- PR #689 final head `ecd62976617901488e30e8bc13d4ff47b44c341e` merged as `24cded29cbc7db182905406aeb7330c0d05c545c` on 2026-12-17. Issue #523 closed; Project #5 Status `Done`.
- Exact-head hosted CI: **64 success, 4 conditional skips, 0 failures**.
- Current focused Tab + TabList tests **15/15**, Demo.Pages Release build **0 warnings / 0 errors**, Sass pass. Historical full Release solution build **0 warnings / 0 errors**, tests **895/895**.
- Chrome runtime evidence: InteractiveServer **18/18** with SignalR WebSocket and WASM **16/16**, plus parent TabList **35/35**. Hosted exact-head CI adds Edge compatibility coverage.
- No post-merge diff in Tab component/CSS/focused tests/TabShowcase. `TabItems.razor` is PR #743 / Issue #421 Demo route coverage, not an M95 code change.
- No native Windows Contrast Themes, spoken Narrator/NVDA/VoiceOver, human designer sign-off or pixel-diff certification is claimed.