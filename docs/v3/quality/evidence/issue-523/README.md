# Issue #523 — Tab evidence

> **Completed and integrated:** PR [#689](https://github.com/vrassouli/Bluent/pull/689) merged Issue #523 into `bluent-v3` on 2026-12-17 (final head `

## Scope

Independent source/API contract, design proposal, child showcase and regression coverage for the existing Tab child component. Parent selection, keyboard, focus, ARIA and overflow remain in TabList.

## Current evidence

| Gate | Result |
|---|---|
| Tab child API / renderer tests | 7/7 focused TabContractTests; combined with the existing TabList renderer suite, 15/15. |
| Parent regression | Upstream TabList #465 merged via PR #615; its baseline Chrome/WebAssembly probe passed 35/35 assertions. |
| Demo.Pages Release build | Passed, zero warnings / zero errors. |
| Demo WebAssembly Debug build | Passed, zero warnings / zero errors. |
| Demo.SSR Release build | Passed, zero warnings / zero errors. |
| Full solution Release build | Passed, zero warnings / zero errors. |
| Full solution tests | 879/879 passed. |
| TypeScript / SCSS | TypeScript build passed; SCSS build passed with existing Sass/Bootstrap deprecation warnings only. |
| Docs contract | Zero findings. |
| Skill contract | Seven task Skills checked, zero findings. |
| Markdown links | 540 Markdown files checked, zero broken local links. |
| Public inventory / whitespace | 66/66 inventory checks; git diff --check passed. |
| Chrome / Blazor WebAssembly runtime | Manual real-browser CDP verification: mobile 390px without document overflow, keyboard ArrowRight/Enter, touch activation, actual Dark/RTL header switches, reduced-motion 0s, touch activation, and browser-emulated forced-colors focus (2px Highlight-mapped outline); no runtime/console errors or failed HTTP responses. |
| Screenshots / runtime record | chrome-ssr-desktop.png, chrome-wasm-mobile-390.png, chrome-wasm-forced-colors-390.png, chrome-wasm-brand-theme.png, and the two Chrome runtime JSON reports. An experimental standalone probe was removed after its temporary WASM host returned 404 for blazor.boot.json; it is not counted as a pass. Manual CDP runs against the actual Development WebAssembly host are the retained browser evidence. |
| Hosted exact-head CI / review PR | Final PR #689 head `ecd62976617901488e30e8bc13d4ff47b44c341e`: **64 successes, 4 conditional skips, 0 failures**; merged as `24cded29cbc7db182905406aeb7330c0d05c545c`. |

## Hosted PR CI follow-up (2026-12-17)

The exact PR head has green hosted workflows. The Chrome / Server retry passed all 101 checks on the same PR merge commit. The preceding failure occurred on a newer hosted runner image; a rerun on the older image succeeded. This is evidence of runner/browser-environment sensitivity, not proof of a Chrome-only defect. No source changes to Button, TextField or the shared compatibility probe were introduced by #523.

## Post-rebase validation (2026-12-17)

- Rebased task branch onto `bluent-v3` commit `708b167977e213061b40e647a85e2b592c04c5de` (#524 ListItem), preserving the Tab migration entry and regenerating the combined SCSS/minified component bundle.
- Exact rebased head before this evidence update: `30c06ca09c7d8860d5e47b44ea90d8508c3f18a0`.
- Full Release solution build: 0 warnings, 0 errors; full solution tests: **879/879**.
- TypeScript and SCSS builds passed; docs contract 0 findings; Skill contract 7 reviewed files / 0 errors; Markdown links 540 files / 0 broken; `git diff --check` passed.
- Focused Tab + TabList renderer tests were separately rerun at 15/15 before the rebase; full solution test count includes the #524 additions.
- Historical pre-merge gate: exact-head hosted CI was pending at the time; superseded by final PR #689 result **64 success / 4 conditional skips / 0 failures**.

## Limitations and truthfulness

HtmlRenderer tests and Release compilation are not browser focus/visual verification. Browser-emulated forced-colors is not native Windows Contrast Themes. Chromium accessibility-tree inspection is not spoken Narrator/NVDA/VoiceOver acceptance. No human designer sign-off, independent reviewer or pixel-diff result is claimed. Browser-emulated forced-colors does not prove native Windows Contrast Themes, and no spoken screen-reader acceptance is claimed.

## Current-head verification and CI harness correction (2026-12-17)

The previous current-head Compatibility Browsers workflow (`50044504721`) completed with `failure`: only `Edge / Server` failed, including on a targeted retry. The retry did not establish a Tab component defect. It failed in the first generic Button callback probe, before any Tab-specific assertion, while other render-mode/browser jobs passed.

The shared fixture already exposes `data-bluent-compatibility-interactive="true"` only after its first `OnAfterRenderAsync`. The browser probe had waited only for server-rendered prerender markup and then repeatedly called synthetic `HTMLElement.click()`. This allowed the first event to be dispatched before the InteractiveServer circuit had attached handlers. The probe is now fail-closed: it waits for the interactive-render marker, scrolls the fixture Button into view, hit-tests the exact pointer target, dispatches one real CDP pointer click, and requires exactly one trusted click event plus exactly one component-state increment. New negative quality-contract tests reject removal of the readiness wait or trusted pointer evidence. The fixture comment now correctly covers both InteractiveServer and WebAssembly.

Local verification on the corrected working tree:

- Focused Tab + TabList renderer tests: **15/15 passed**.
- Full Release solution build with warnings as errors: **0 warnings, 0 errors**.
- Full solution Release tests: **879/879 passed**.
- v3 quality-gate contract: PASS; its Python regression suite: **56/56 passed**.
- v3 docs contract: **0 findings**; Skills contract: **7 reviewed files, 0 errors**; Markdown links: **540 files, 0 broken**.
- TypeScript and SCSS builds passed; `git diff --check` passed.
- Corrected real-browser Compatibility probe in Chrome / InteractiveServer: **81/81 checks, 0 errors**.
- Corrected real-browser Compatibility probe in Chrome / WebAssembly: **81/81 checks, 0 errors**.
- Dedicated TabList real-browser probe on `/components/tablists`: **35/35 assertions passed, 0 failures**, including real CDP pointer activation of the overflow trigger and MenuItem, focus restoration, reciprocal ARIA/panel relationships, keyboard navigation, RTL, disabled skipping and 320px overflow.

The two local generic compatibility runs used a temporary probe copy that omitted only the Windows-specific native persisted-site-zoom cleanup subtest; the committed Windows CI workflow still runs its complete native zoom contract. These Chrome runs are local macOS evidence, not an Edge result. Browser-emulated forced-colors remains distinct from native Windows Contrast Themes. No spoken screen-reader session or human designer sign-off is claimed.

Historical pre-merge note, superseded: the final PR #689 head received 64 successful checks, 4 conditional skips and 0 failures.

## Post-CardPreview base rebase and verification (2026-12-17)

The task branch was rebased again after CardPreview #515 landed on `bluent-v3` as `06f0fde2580ddfa9cfce50d19888305c192b06ca`, retaining the earlier ListItem #524 base. The rebase preserved both components' documentation and implementation records. The migration ledger now assigns CardPreview **M93** and Tab **M94**; Component Router, v3 README, Skills index and source CSS retain both components.

- Rebased source head before this evidence-only update: `fb25e3a8ad1206985fb9123985414875ebb0c31f`; `origin/bluent-v3` is an ancestor of this head and the worktree is clean.
- Rebuilt SCSS and the Bluent.UI Release target, which regenerated the shipped minified stylesheet. The final compiled and minified files contain both `.bui-tab-list` styles (115 selectors in minified output) and `.card-preview` styles (9 selectors).
- Focused Tab + TabList tests: **15/15 passed**.
- Full solution Release build with warnings as errors: **0 warnings / 0 errors**.
- Full solution Release tests: **891/891 passed** (includes the #515/#524 base additions).
- Quality-gate contract: **56/56 passed**; docs contract **0 findings**; Skills contract **7 reviewed / 0 errors**; local Markdown links **545 files / 0 broken**; public inventory check **66/66**.
- TypeScript and SCSS builds passed; `git diff --check` passed.
- Dedicated TabList real-browser probe rerun after this rebase in Chrome/WebAssembly: **35/35 assertions, 0 failures**, against the actual `/components/tablists` route; retained JSON evidence is under `/tmp/bluent-523-tablist-runtime-rebased` (temporary probe script removed).
- Historical pre-merge run on `a071875cd4acf0e1789534eaa8d755edceab2fb9`: 30 jobs (26 success, 4 matrix skips, 0 failures). This was not final PR evidence; PR #689 final head `

The minified stylesheet is rebuilt from the combined source, not copied from either side of the merge. No changes to the public Tab API or Tab behavior were needed to accommodate CardPreview. Human design approval, native Windows Contrast Themes and spoken screen-reader acceptance remain unclaimed.


## Post-ActionCardGroup #525 rebase and final local verification (2026-12-17)

The task branch was rebased onto the latest `bluent-v3` integration head `f3078dc6` (ActionCardGroup #525). Two shared documentation conflicts were resolved by preserving both component entries in `docs/v3/README.md` and both migration records in `MIGRATION-IMPACT-LEDGER.md`. ActionCardGroup retains migration **M94**; Tab is now **M95**. The source/API implementation for Tab did not require changes during this rebase.

Verified on the rebased source tree at `b0bcd27f`:

- Focused Tab + TabList renderer tests: **15/15 passed**.
- Full solution Release build with warnings as errors: **0 warnings / 0 errors**.
- Full solution Release tests: **895/895 passed** (including the new ActionCardGroup base tests).
- Quality-gate contract suite: **56/56 passed**; docs contract: **0 findings**; Skills contract: **7 files / 0 errors**; Markdown links: **550 files / 0 broken**.
- Public API inventory: **66/66**; inventory regression tests: **20/20 passed**.
- SCSS rebuilt and the shipped minified CSS regenerated. The output contains TabList (`.bui-tab-list`), CardPreview (`.card-preview`) and ActionCardGroup (`.bui-action-card-group`) styles together.
- `git diff --check` passed.

Historical pre-merge note, superseded: final exact-head PR #689 CI completed with 64 successes, 4 conditional skips and 0 failures; the PR merged into `bluent-v3`. Existing limitations remain: no independent human designer sign-off, native Windows Contrast Themes run or spoken screen-reader acceptance is claimed. The existing 2.x reference/packages and stable branches remain untouched.


## Post-ActionCardGroup closeout rebase (2026-12-17)

After ActionCardGroup #525 closeout PR #693 merged, `bluent-v3` advanced to `856426939ca264f06a29a2106b499039465bf19a`. The Tab task branch was rebased onto this exact base; the README conflict was resolved by retaining the current #525 closed/Done record and the Tab #523 entry. The current migration ledger keeps ActionCardGroup at **M94** and Tab at **M95**. No Tab implementation/API changes were required by this docs-only base update.

Current reviewed task source head: `d0944f7fae6d7aa142cd313fb6f4447fa40f5564`. Local checks on this tree: focused Tab + TabList **15/15**; Release solution build **0 warnings / 0 errors**; full solution tests **895/895**; quality contract suite **56/56**; docs contract **0 findings**; Skills contract **7 reviewed files / 0 errors**; Markdown links **550 files / 0 broken**; public API inventory **66/66**; inventory regression tests **20/20**; SCSS build passed; `git diff --check` passed. The regenerated combined CSS retains TabList, CardPreview and ActionCardGroup styling.

Historical pre-merge note, superseded: final PR #689 head `ecd62976617901488e30e8bc13d4ff47b44c341e` received 64 successful checks, 4 conditional skips and 0 failures, then merged as `24cded29cbc7db182905406aeb7330c0d05c545c`. The review remains AI-performed; no independent human designer sign-off, native Windows Contrast Themes session, or spoken screen-reader acceptance is claimed. No stable branch, released 2.x package, tag or deployment is changed.

## Post-merge reconciliation (2026-12-23)

- PR #689 final head `ecd62976617901488e30e8bc13d4ff47b44c341e` merged as `24cded29cbc7db182905406aeb7330c0d05c545c` on 2026-12-17. Issue #523 is closed and Project #5 Status is `Done`.
- Exact-head hosted PR CI: **64 successes, 4 conditional skips, 0 failures**. This supersedes the pre-merge pending statements and earlier-head summaries above.
- Current focused Tab + TabList tests: **15/15**; current Demo.Pages Release build **0 warnings / 0 errors**; Sass build passes. Historical full solution Release build **0 warnings / 0 errors**, tests **895/895**.
- Browser evidence: Chrome InteractiveServer **18/18** (SignalR WebSocket connected), Chrome WebAssembly **16/16**, parent TabList **35/35**. Hosted exact-head PR CI adds Edge compatibility coverage.
- No post-merge diff in Tab source, CSS, TabContractTests or TabShowcase. `TabItems.razor` is a later Demo route from PR #743 / Issue #421, not an M95 implementation change.
- No native Windows Contrast Themes, spoken AT, independent human designer sign-off or pixel-diff certification is claimed.