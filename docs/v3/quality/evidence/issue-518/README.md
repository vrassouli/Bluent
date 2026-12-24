# Issue #518 — NavItem quality evidence

> **Completed and merged:** PR #678 merged into `bluent-v3` on 2026-12-16 (final head `6b0c99d6c0cc22d16f8414c3521e27661b089b0c`, merge `13698bff397a8d49186b78fe78b4a64e76975915`). Issue #518 is closed and Project #5 Status is `Done`. The checkpoint below records historical task-branch evidence and limitations; it is not the current in-progress status. This is unreleased v3 integration only.

## Source and design

- Repository: `vrassouli/Bluent`; base branch: `bluent-v3`; task branch: `v3/issue-518-nav-item`.
- Original implementation source: `src/Bluent.UI/Components/NavListComponent/NavItem.razor(.cs)`.
- Editable owned Penpot: Bluent v3 Design System, file `b64f6665-c9ab-80b5-8008-c4ac99d9d000`, Page 106 `98b14eb3-7de9-80c9-8009-1a19182ea896`.
- Boards inspected: anatomy/API `98b14eb3-7de9-80c9-8009-1a1953eddc8b`; visual states/themes `98b14eb3-7de9-80c9-8009-1a195a758c46`; keyboard/semantics/RTL `98b14eb3-7de9-80c9-8009-1a1966791f04`.
- Board PNG exports were opened and visually inspected through Penpot. The editable boards are engineering design drafts. No independent human design sign-off or pixel-diff approval is claimed.

## Current local implementation

- Recompute current-route state when `Href` or `Match` changes, including clearing a prior match after `Href` is removed.
- Suppress current-route and active-descendant visual state for disabled rows and ignore disabled descendants when marking ancestors.
- Use semantic brand background/foreground/stroke tokens for the current route; preserve a separate focus outline. Disabled rows suppress hover/pressed surface. Forced-colors and reduced-motion rules remain in place.
- Preserve all nine direct NavItem parameters and inherited Bluent base/Tooltip surface. No public API parameter, JS module, package, icon or font asset has been added.
- Extend `/components/nav-lists` with a dedicated NavItem visual-state section.
- Trace legacy [#411](https://github.com/vrassouli/Bluent/issues/411) expandable-item keyboard/ARIA finding to the parent [#466 / PR #619](https://github.com/vrassouli/Bluent/pull/619); #518 preserves the native sibling disclosure design and does not re-open that parent-owned work.
- Add standalone component reference, design/API contract, API/asset inventory, M85 migration note and task Skill.

## Executed checks

| Check | Result | Notes |
|---|---|---|
| `dotnet restore tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --disable-parallel` | Passed | Restored test project and required referenced projects. |
| Focused `NavItemComponentTests` + `NavListRenderSemanticsTests` | **13/13 passed** | HtmlRenderer/source/API assertions, including current-route update, Href clearing, disabled route, disabled descendant and direct API inventory. |
| Production Chrome InteractiveServer + WebAssembly probes | **Both interactive** | Both probe pages and shared CSS HTTP 200; real native disclosure click and keyboard activation verified. |
| Keyboard interaction (Chrome, both render modes) | **Pass** | Tab traverses current link → regular link → disclosure button (skips disabled row); Space opens child list; Escape closes it. Focus-visible outline is distinct from the persistent current-route marker. |
| RTL / 320px (Chrome WebAssembly) | **Visual pass** | Direction switch changed the probe to RTL; row bounds remained within 320px viewport. Labels/icons reflowed and the disclosure indicator reversed. |
| Long-label wrap / 320px (Chrome WebAssembly) | **Visual pass** | A long destination label wraps to 3 lines (52.5px text height; 68.5px row height) rather than ellipsis-clipping; row remains inside the 320px viewport in both LTR and RTL. |
| `npm ci --prefix src/Bluent.UI` | Passed | Installed the committed lockfile dependencies; npm reported 0 vulnerabilities. |
| `npm run build:scss --prefix src/Bluent.UI` | Passed | Generated component CSS and minified bundle. Existing Sass/Bootstrap deprecation warnings are upstream and not new compilation errors. |

## Remaining checks / limitations

- The local Release builds of `Bluent.UI`, `Bluent.UI.Demo.Pages` and production `Bluent.UI.Demo.SSR` each pass with **0 warnings / 0 errors**. Full `Bluent.sln` Release build passes with **0 warnings / 0 errors**.
- Full Release solution tests: **816 passed / 0 failed / 0 skipped**. Focused `NavItemComponentTests` + `NavListRenderSemanticsTests`: **13/13 passed**.
- `check_v3_docs_contract.py`: PASS (0 findings); `check_v3_skill_contract.py`: PASS (7 reviewed files, 0 errors); `check_markdown_links.py`: PASS (498 Markdown files); `git diff --check`: PASS.
- Chrome production-published InteractiveServer: `/components/nav-lists` and `/_content/Bluent.UI/bluent.ui.components.min.css` returned HTTP 200. The CSS-loaded page was visually inspected at 1440×900. DOM showed the current and regular destinations as native anchors (the current one with `aria-current="page"`), disabled destinations as non-interactive `aria-disabled` spans with no `href`/`aria-current`, and the parent group as a native disclosure button with an expanded nested list. The disabled route did not set an active-descendant marker on its parent. Chrome diagnostics after using the published fixture were empty. This is a production SSR browser smoke, not the full cross-browser interaction matrix.
- Still pending: Edge and WebAssembly runtime; a focused small-viewport visual pass after isolating the demo shell; native keyboard focus transitions across current/regular/disabled/disclosure controls; verified theme and browser-emulated forced-colors/reduced-motion states. The existing demo has an RTL Persian host specimen, but a dedicated NavItem RTL/size matrix has not been accepted here.
- Native Windows/macOS OS contrast and spoken Narrator/NVDA/VoiceOver testing have not been performed. AX/DOM snapshots and browser emulation do not substitute for native OS or spoken AT evidence.
- On the previous source head `af5b7658b1267346ef9717a077a58cfd2edfa7b5`, exact-head GitHub Actions completed with **64 passing checks, 3 skipped, 0 pending and 0 failed** after rerunning two transient browser harness failures (Dialog focus timeout and native zoom cleanup). The reruns passed; they did not require changes outside the NavItem branch. The long-label wrap refinement is a subsequent local checkpoint and needs a fresh exact-head CI run after push.
- At this historical checkpoint Project #5 was **In progress**. It was subsequently moved to **Done** after PR #678 merged on 2026-12-16. No v2.x modification, stable publication or deployment was performed.

## Review record

The delegated AI review inspected all three editable Penpot boards, source/API and ownership, route recomputation, disabled semantics, current/focus/expanded states, generated styles, full Release build/test output, docs/Skill/links checks, and production-published Chrome InteractiveServer/WebAssembly probes. The focused renderer coverage guards stale `Match`/`Href` route state and disabled descendants; live probes confirm disclosure, Tab/Space/Escape, distinct focus/current indication, 320px RTL reflow and three-line wrapping for a long destination. Theme/forced-colors/reduced-motion matrix and native OS contrast/spoken AT were not independently verified. PR #678 subsequently passed exact-head hosted CI (64 successful checks, 3 conditional skips, 0 failed), merged into `bluent-v3`, and Issue #518/Project #5 were closed/marked Done.
## Post-merge disposition and current Issue #424 revalidation (2026-12-23)

### Accepted integration

- PR [#678](https://github.com/vrassouli/Bluent/pull/678), final head `6b0c99d6c0cc22d16f8414c3521e27661b089b0c`, merged into `bluent-v3` as `13698bff397a8d49186b78fe78b4a64e76975915` on 2026-12-16.
- Exact-head hosted checks: **64 SUCCESS, 3 SKIPPED, 0 failed**. Issue #518 closed on 2026-12-16; actual Project #5 Status is `Done`.

### Current Issue #424 revalidation

- Current task head: `8c6e3570c474ac2d9ca136f03771bbbf9e1e6697`.
- Focused `NavItemComponentTests` + `NavListRenderSemanticsTests`: **13/13**.
- `Bluent.UI` and `Bluent.UI.Demo.Pages` Release builds: **0 warnings / 0 errors**; SCSS build passed.
- Full Release solution build: **0 warnings / 0 errors**. Full Release tests: **1108/1108**, 0 failed / 0 skipped.
- `NavItem.razor(.cs)`, `NavLists.razor`, `_nav-list.scss` and focused `NavItemComponentTests.cs` have no post-merge source diff in this checkout. M85 remains a corrective state/visual behavior and discovery/documentation contribution; its public CLR API has nine direct parameters and no new API after merge.

### Browser and design evidence boundaries

- The existing task record documents Chrome local InteractiveServer and WebAssembly interaction probes: native sibling anchor/disclosure controls, Tab/Shift+Tab, Space, Escape, disabled-item skip, visible focus outline distinct from current-route state, RTL and 320px long-label wrapping. It also documents a production-published Chrome SSR DOM/semantic smoke.
- The old checkpoint did not record a dedicated NavItem Edge/WebAssembly matrix and did not retain per-run JSON/PNG files in the issue evidence directory. This audit did not manufacture new browser artifacts; the browser evidence remains the consolidated task log above.
- Native Windows/macOS Contrast Themes and spoken Narrator/NVDA/VoiceOver were not tested. Browser forced-colors is emulation. Penpot Page 106 boards remain editable AI-reviewed engineering drafts; no independent human designer sign-off or pixel-diff certification is claimed.

Earlier In progress / pending / unmerged wording describes only the dated pre-merge checkpoint; the accepted merge and Done status above are authoritative.