## 2026-12-22 Demo Charts navigation #742 — fix and local acceptance

- Issue #742 is **In progress** in GitHub Project #5 (P2 / M). Work is isolated on `v3/issue-742-demo-charts-navigation`, created from `bluent-v3`; PR base is `bluent-v3` only. No `Dev`, `main`, stable/2.x, package release or deployment changes.
- Root cause: `DemoPageTransition` keyed the wrapper containing `@Body` from `RouteKey`, causing a second full routed-subtree remount on each route change in addition to Router ownership. The Charts/Gauge asynchronous JS initializers could then query a removed canvas/host. The source fix keeps the wrapper stable and replays its existing entrance animation on the wrapper after render; reduced-motion is respected. No Chart/Gauge API or Chart.js changes.
- Validation: focused `DemoNavigationRouteTests` 2/2; Demo.Pages Release build, WebAssembly Demo Debug build and SSR Demo Debug build all 0 warnings / 0 errors; full Release solution build 0 warnings / 0 errors; full Release tests 1,105/1,105; Docs contract 0 findings; Skills contract 0 errors; Markdown links 684 files; diff check clean.
- Edge/WebAssembly and Chrome/WebAssembly runtime probes each passed **71/71**: Home → Charts; Sliders, Trees, TreeItem, DockPanel and SplitPanel; return to Charts; three Charts ↔ Diagrams cycles; stable wrapper identity; 16 live chart canvases and Gauge; direct URL and refresh. Every page rendered its real showcase content, the wrapper stayed the same DOM node, there were zero JS/Blazor exceptions or application network failures, and both isolated browser profiles were cleaned. The local .NET hot-reload-settings 404 is an optional tooling endpoint, not an application asset failure. Reports/screenshots: `docs/v3/quality/evidence/issue-742/runtime/`.
- Editable route/lifecycle flow map: owned Penpot **Bluent v3 Design System**, Page 140, board `59611a4e-fe50-805d-8009-2272da940e7c`. Review/design notes are AI-performed, not independent human designer sign-off, pixel-diff, native Windows Contrast Themes, or spoken screen-reader acceptance.
- Dedicated Chrome/Edge hosted browser workflow: `.github/workflows/v3-issue-742-demo-navigation.yml`. Keep the actual Project #5 status **In progress** until the task PR and exact-head hosted CI are ready; then advance through Review. Merge only into `bluent-v3` after acceptance.
## 2026-12-21 Fluent parity audit #552 — closeout review checkpoint

- Retrospective audit deliverable is complete and has a delegated AI acceptance record at `docs/v3/quality/reviews/issue-552.md`; matrix/report/README cross-link it. All 18 families have issue/PR/source/API/upstream/design/evidence references, a bounded disposition and next action.
- Honest disposition: 5 families verified within bounded accepted scope; 13 retain explicit family-level evidence/approval gaps or separately owned follow-up; 0 confirmed untracked source defects; 0/18 blanket Fluent parity approvals. These 13 residuals are not counted as passes or silently closed.
- PR #741 targets `bluent-v3` only. Closeout documentation commit `ffabd0d78d88f50d6442b6465ccf4b45a7226a69` added the review record and made it an evidence link for every family. Exact-head hosted CI is being re-run; retain Project #5 In progress until that SHA passes and the PR is accepted/merged.
- No Bluent component runtime/API change, Dev/main/stable/2.x edit, package publish, release or deployment is included. The #418 token foundation remains complete; #424 remains the broader consumer-migration path. Slider's UIA FullDescription/Narrator and other listed native AT/contrast items remain explicitly deferred, not passed.

## 2026-12-19 DockBar #545 — implementation in progress

- Project #5 is In progress on the isolated task worktree and branch v3/issue-545-dockbar, created from bluent-v3. The main checkout's unrelated #531 changes remain untouched.
- Grooming gates were separated from post-Ready deliverables; status advanced Backlog → Ready → In progress (P2, M).
- Public DockBar API remains unchanged: DockName, DisplayTitle, Orientation, RotateItems plus inherited common/Tooltip members. Root is role=group; child Button owns focus, Enter/Space and aria-pressed.
- Added canonical docs, design/API contract, compiled inventory, M114, task Skill, evidence ledger, README/router entries, rotated demo and renderer test.
- Penpot Page 132 boards remain DRAFT; plugin suspension prevented fresh visual review. No human sign-off/pixel-diff claimed.
- Full Release verification and browser evidence are maintained in docs/v3/quality/evidence/issue-545/README.md. No stable branch or release changes.

## 2026-12-19 RedoToolbarButton #542 — implementation in progress

- GitHub Project #5 Status: **In progress**; isolated task worktree/branch v3/issue-542-redotoolbarbutton is based on bluent-v3 and targets that branch only. The original VHD-PC4 checkout's unrelated #531 local changes remain untouched.
- Owned Penpot Page 124 contains three editable #542 engineering boards covering API/anatomy, CommandManager redo availability and lifecycle, and accessibility/RTL/inherited themes.
- The existing three-parameter RedoToolbarButton API and CommandManager event/activation contract are preserved. Added a standalone v3 reference, design/API contract, API inventory, M105, task Skill, focused renderer regressions, and a dedicated editor-history demo with document-manager switching and Persian RTL icon-only action.
- Focused renderer tests passed 5/5; Release solution build passed with 0 warnings/errors and 963/963 tests. Documentation/Skill contracts, 599 Markdown links, inventory check and diff check passed. Production-published SSR InteractiveAuto browser verification passed in Chrome and Edge; Edge CDP report (29/29), desktop/mobile screenshots, and runtime limitations are retained under docs/v3/quality/evidence/issue-542/runtime/. Exact-head hosted CI remains pending after PR publication; keep Project #5 In Progress until that gate passes. No stable Dev/main/2.x, NuGet, release or deployment changes.
## 2026-12-14 Bluent v3 HierarchyTreeBrowser #491 — implementation in progress

- GitHub Project #5 Status is **In progress**. Task branch `v3/issue-491-hierarchy` is based on `bluent-v3`; all PR work targets `bluent-v3` only. Stable `Dev`/`main` and v2.x source/packages/releases/deployments remain unchanged.
- Scope is `HierarchyTreeBrowser` and its recursive `HierarchyTreeItem` renderer. `HierarchyItemBrowser` belongs to child issue #539. The #421 Component Lab platform prerequisite was previously accepted through PR #557; the broader 66-family ledger remains independent and open.
- Added the owned Penpot page 99 design proposal (three editable boards) and implementation fix for safe unmatched-attribute forwarding to Tree, with request-version/disposal guards for asynchronous child loads and stable recursive refresh snapshots.
- Added the canonical v3 reference, API/design contract, API/asset inventory, demo route `/components/hierarchy-tree-browsers`, M75 migration, task Skill and retained evidence. No public consumer API was added; the compiled public contract should remain unchanged.
- Focused HtmlRenderer suite passes 5/5; Demo.Pages Release build passes 0 warnings / 0 errors. Full solution build and local validation are green; macOS Chrome WebAssembly is 27/27 and production InteractiveServer is 24/24, including CDP pointer hit-tests, RootOnly and worker-thread refresh. Hosted exact-head CI: 10/10 workflows green, including 4/4 Hierarchy Chrome/Edge × WASM/production Server cells (27/27, 24/24, 27/27, 24/24). PR #653 is open/unmerged pending maintainer review; native Windows Contrast Themes and spoken AT remain unverified. Native OS contrast and spoken AT are not claimed.

## 2026-12-12 Toast #470 — merged completion checkpoint

- **Done:** Issue #470 is closed as completed; GitHub Project #5 is **Done**. [PR #623](https://github.com/vrassouli/Bluent/pull/623) was squash-merged into `bluent-v3` on 2026-12-12. Merge commit: `691304109420bb5f9d0c57c3e0be05bfc1f8dc08` (verified as the current `bluent-v3` head). The task branch and its worktree were removed after merge.
- Accessibility fix: the container pre-renders 24 stable polite status slots (four for each of six placements). None/Info renders inside its assigned polite slot; Success/Warning/Error render as assertive alert siblings outside the empty polite slot. Stable slot ownership avoids neighbor-triggered reannouncements and polite/assertive double announcements. Public Toast/service API remains unchanged.
- Validation on the synchronized final tree: full Release solution tests **584/584**; full Release solution build with `-warnaserror` **0 warnings / 0 errors**; focused `ToastRenderSemanticsTests` **16/16**; Sass build; docs contract **0 findings**; Skills contract **0 errors**; Markdown links **382 files**; `git diff --check` all pass.
- Exact-head hosted CI on `84b3c5e286f1f93585761d52bd09fa067326c989`: Baseline Quality Gate 2/2, Chrome/Edge × InteractiveServer/WebAssembly compatibility 30/30, Interaction Source Contract 9/9, Public Component Census 2/2 — **43/43 jobs successful**.
- Native assistive-technology evidence: production-published InteractiveServer in Edge with NVDA 2026.3.2 passed **15/15** assertions. Info, Error and Warning each generated exactly one NVDA debug speech sequence (26 events total); all Dismiss buttons were focused and activated using native Windows UIA/Enter. This is debug speech-event evidence, not an audio recording or audible-playback certification; Narrator, VoiceOver and WCAG conformance were not tested.
- Evidence: `docs/v3/quality/evidence/issue-470/native-nvda/` (JSON report, transcript and screenshots). The temporary Blazor route, isolated Edge profile/process tree and temporary NVDA profile/process were cleaned up by the runner.
- Design: the existing owned Bluent v3 Design System Figma fallback accessibility/lifecycle board `336:219` (file `JfxkDgSbNr8W0ppUZPQPHc`) documents the stable-slot / alert-sibling architecture and single-announcement evidence. No independent human designer signature or pixel-diff certification is claimed.
- **Release boundary:** this is merged but remains an unreleased `bluent-v3` development change. No `Dev`, `main`, stable/v2.x merge, NuGet publication, stable release or deployment occurred.

## 2026-12-11 Toast #470 — rebased v3 implementation checkpoint

- GitHub Issue #470 and Project #5 remain **In progress**. PR #623 remains Draft and targets `bluent-v3` only. Task branch `v3/issue-470-toast` has been rebased onto the current base, including Accordion #469 (`0573888a`) and MessageBar #471 (`4b289227`); no Dev/main/stable/2.x source, NuGet package, release or deployment is changed.
- The existing public Toast parameter surface, three `IToastService.ShowAsync` overloads and public `ToastConfiguration` constructor/properties are preserved. Standard configurator intent remains internal and is projected through existing `Toast.AdditionalAttributes`; compiled Toast CLR contract remains unchanged.
- Runtime fixes: map None/Info to polite status and Success/Warning/Error to assertive alert; make animation completion one-shot; pause auto-dismiss on pointer hover and keyboard focus; clear timer references atomically; marshal service events through the renderer dispatcher; complete pending tasks for no-container/disposal; cap each placement at four with oldest same-placement eviction returning `null`.
- Styling: neutral theme surface; 16px flex gap; six fixed placements; logical RTL positioning/motion; responsive 380px max width; `prefers-reduced-motion` and forced-colors styles. SCSS and the generated component CSS bundles were rebuilt after integrating the Accordion, MessageBar and Toast sources.
- Migration ledger: Toast now owns **M60**, following Accordion M58 and MessageBar M59. The interactive `/components/toasts` playground, v3 reference, API/asset inventory, design/API contract, changelog, v3 index, llms routing and task Skill remain in place. Existing `docs/components/toast.md` is unchanged.
- Local verification on the merged tree: focused Toast renderer/contract tests **15/15**; full Release solution tests **582/582**; full Release solution build **0 warnings / 0 errors**; Bluent.UI Release build **0 warnings / 0 errors**; Sass 1.108.2 generation passed (with existing upstream Bootstrap/legacy `@import` deprecation notices); docs contract and Skill contract passed with 0 findings/errors; Markdown links passed for 376 files; native-zoom quality source contract suite **52/52**; `git diff --check` passed.
- Real-browser evidence: Chrome + Debug WebAssembly on MacBook3 covers six placements in LTR/RTL, Light/Dark, desktop/mobile, intent/live-region mapping, dismiss, four-item eviction, no mobile overflow and keyboard focus pausing. Production-published InteractiveServer on Dev01 verifies circuit hydration, service-delivered Error (`role=alert`) and Info (`role=status`) Toasts, dismiss and four-item cap. Native Windows High Contrast Black visibly maps the Toast to black system surface/white text/visible edge; the original Windows setting was restored. The native Chromium zoom probe against the production InteractiveServer host passed **10/10 at 200% and 10/10 at 400%**, zero document overflow, real pointer/Tab/Enter interactions and zero remaining run-owned browser processes. Evidence is retained under `docs/v3/quality/evidence/issue-470/`.
- Shared Dialog/Chrome harness repair remains scoped to the quality probe, not Toast product code. On the rebased task head, Chrome 159 / Production InteractiveServer passed **31/31** assertions; the report and seven screenshots are saved under `docs/v3/quality/evidence/issue-459/` with the `chrome-server-rebased` prefix.
- Hosted CI must be checked again against the final rebased/pushed head. Prior results from pre-rebase commits are not counted as current-head CI. Native Windows capture did not separately query the CSS `forced-colors` media-query value; spoken NVDA/Narrator/VoiceOver acceptance, WCAG/screen-reader certification and independent pixel-diff certification are not claimed.
- Next workflow: commit the source-aligned migration/quality evidence, force-with-lease push only `v3/issue-470-toast`, dispatch and verify exact-head CI, and keep #470 In progress / PR #623 Draft until all required gates and acceptance criteria are met.

## 2026-12-12 DataGrid #474 - engineering review complete; PR ready for review

- Task branch: v3/issue-474-datagrid, rebased onto the current bluent-v3 base including Toast #470. PR #627 targets bluent-v3, is Ready for Review, open, and not merged. GitHub Project #5 remains In progress until acceptance/merge.
- Implementation: one virtualized row stream, sticky frozen cells, synchronized header/body horizontal scrolling, grid/row/cell semantics, active-descendant keyboard navigation including RTL, async provider cancellation/latest-wins handling, localized loading/empty/error states, and a static-rendering JS interactivity guard. The #508-owned DataGridColumn public contract is unchanged.
- Local VHD-PC4 Release validation on the Toast-rebased tree: solution build passed with -warnaserror (0 warnings/errors); focused DataGrid renderer tests 6/6; full Release tests 590/590; Issue #418 additive API ledger tests 8/8. Production-published SSR host built successfully using SDK 10.0.403. The merged CSS was regenerated from source after preserving both Toast and DataGrid imports; Bluent.UI Release build passed with 0 warnings/errors.
- Post-rebase browser matrix after minified CSS regeneration: Chrome 158 and Edge 159 x WebAssembly and Release-published Production InteractiveServer; 13/13 assertions per cell (52/52 total); zero console errors and uncaught page exceptions. Evidence JSON/PNG is under docs/v3/quality/evidence/issue-474/browser-local/.
- Hosted CI on pre-rebase head 87f2ac1daf05679f45dfcf79b04bbfbf5c177a7d: 13/13 workflows and 67/67 checks passed. The Toast-rebased interim head 78552ad062121a15f935000370c238a0624845c7 had 11/13 workflows and 61/67 check runs successful at the last poll (two running, no failures); the minified CSS/evidence fix must pass its own exact-head CI.
- Native Windows 11 High Contrast Black was enabled through SPI_SETHIGHCONTRAST and visually inspected in Edge/Production InteractiveServer. Borders, header/cell separation and active focus remained identifiable. Original OS state (flags=126, disabled, High Contrast Black scheme) was restored and read back exactly. Narrator was launched; Windows UI Automation exposed grid/cell names and focus transitions, but spoken output was not independently captured or heard.
- The three editable Figma boards received engineering parity review for anatomy/API, async states, frozen columns, RTL and keyboard behavior. They are engineering design artifacts, not independent designer sign-off or pixel-diff certification.
- Remaining evidence boundaries: independently captured spoken Narrator output and independent designer/pixel-diff sign-off. No Dev/main/stable/2.x merge, package publication or deployment.
## 2026-12-11 NavList #466 — merged-base validation checkpoint

- GitHub Project #5 remains **In progress** until the final pushed PR head passes hosted CI and PR #619 is accepted/merged into `bluent-v3`. The task workspace is a dedicated worktree so concurrent #468 changes in the original checkout remain untouched.
- Public `NavList` / `NavItem` parameters are unchanged. The component uses named navigation/list semantics, native route anchors and separate disclosure buttons; Escape closes the nearest group and restores focus. JS listener and .NET callback cleanup are explicit.
- The `/components/nav-lists` showcase now includes a named modal Drawer example proving initial focus and the existing `AutoCloseDrawer` behavior. Drawer remains the sole modal and focus-return owner.
- Local evidence on the task tree: focused renderer **8/8**, full .NET suite **544/544**, Chrome/WASM NavList interaction **19/19**, Popover WebAssembly **124/124** and production InteractiveServer **93/93**, headed native macOS keyboard **13 trusted key events**, Drawer lifecycle, docs/Skill/theme/Markdown and source contracts all pass. `Bluent.UI`, Demo.Pages, Demo and SSR Release builds pass with **0 warnings / 0 errors**.
- The CSS forced-colors cascade now retains system `Highlight` for the disclosure focus outline when Dark theme is also active. Chrome emulation is recorded; native Windows Contrast Themes and spoken AT remain untested.
- Drawer-owned Escape dismissal and NavItem route auto-close are both verified in headed Chrome. Route auto-close: the normal 250ms `fade-out` animation emits `animationend`, the dialog is removed, same-document fragment navigation is preserved, and focus returns to the connected launcher. The reduced-motion/zero-animation fallback is verified separately.
- Shared Popover focus restoration: the Windows browser failure is addressed by exact trigger/generation ownership, post-render repair of render-only focus drift and cancellation on trusted user input. Local Chrome Popover probes pass **124/124** on WASM and **93/93** on production InteractiveServer. Exact-head hosted CI must be green after the final push.
- The three editable boards are in the approved Figma fallback working file, page `00 · Foundation research (#417)`, nodes `298:3`, `298:45`, `298:89`, marked **DELEGATED DESIGN ACCEPTED** after source/API/interaction parity review; no independent human designer signature or pixel-diff certification is claimed. A headed Chrome macOS system-keyboard run passed 13/13 trusted key events (seven sequential Tab stops, Enter/Space disclosure toggles, nested Escape/focus return). All 13 exact-head GitHub Actions workflows passed on the reviewed PR head `e0184c9a` (64 successful check-runs). Three editable Figma fallback boards were reviewed and marked DELEGATED DESIGN ACCEPTED; this is not independent human sign-off or pixel-diff certification. Native Windows Contrast Themes and spoken Narrator/NVDA/VoiceOver acceptance remain untested. No stable 2.x/Dev/main source, package, release or deployment is changed.

## 2026-12-10 Breadcrumb family (#467 + #511) — integrated implementation checkpoint

- Project #5: #511 is **Done** after PR #617 was squash-merged into bluent-v3 as 2335279a427cf53b3d8d1edd6f84873ef159b494 with **63/63 exact-head checks green**. #467 remains **In progress** while the root integration PR #616 is reconciled and validated.
- Root task branch: v3/issue-467-breadcrumb → bluent-v3. It now includes the accepted #511 child implementation. No Dev/main/stable/2.x source, package, release or deployment changed.
- Design: Penpot Page 83 (#467) and Page 84 (#511) have three editable boards each. They are marked **AI REVIEWED · ACCEPTED** after delegated source/design/API parity review; this is not an independent human designer signature or pixel-diff certification.
- Root contract: one named nav containing an ordered list; single-line horizontally scrollable trail; Small/Medium/Large sizes; logical RTL separator; 2px focus-visible ring with a 5px scrollport inset at every edge; system Highlight fallback and reduced-motion support. Public root API remains ChildContent and Size.
- Child contract: ancestors are native links with Target; current item is non-interactive text inside li[aria-current="page"]; separators are sibling list items hidden from the accessibility tree and redundant icons are decorative. Existing Title/Href/Target/Icon API is preserved.
- Combined local acceptance: Chrome/Edge × WebAssembly/production InteractiveServer **68/68** browser assertions; focused combined renderer tests **14/14**; Release solution build **0 warnings/0 errors**; full tests **522/522**. Child-only Release suite **515/515**.
- Native Windows 11 + Edge + production InteractiveServer High Contrast on the combined preview: **17/17** assertions, including the real OS forced-colors: active signal. The previous Windows High Contrast state was restored. Native spoken NVDA/Narrator/VoiceOver output remains untested; no blanket WCAG certification is claimed.
- Packaged stylesheet generation is reproducible: bundleconfig.json emits wwwroot/bluent.ui.components.min.css from compiled component CSS; the child current-item, corrected separator, RTL and reduced-motion rules are in the consumer asset.
- Parent PR #616 is being reconciled with merged bluent-v3; exact-head CI and combined validation must pass before #467 is marked Done.
- Foundation #421 remains open for its broader 66-family coverage ledger; that project-wide ledger is separate from the completed BreadcrumbItem child issue.
- All work remains isolated to bluent-v3; no Dev/main/stable/2.x changes.

## 2026-12-10 TabList #465 — current implementation and accessibility acceptance

- Task branch `v3/issue-465-tablist` and PR [#615](https://github.com/vrassouli/Bluent/pull/615) target `bluent-v3` only. Current task head before base synchronization: `9b4a0cf73047049182a3d62ded34895c210aca25`.
- Implementation and local validation: full Release solution build with warnings as errors (0 warnings / 0 errors), full test suite 515/515, focused TabList renderer 7/7, quality-contract tests 51/51, docs and Skills contracts clean, Markdown links validated, NuGet vulnerability audit clean. Current Chrome/Blazor WASM TabList probe: 35/35; shared Menu Runtime: Chrome WASM and production InteractiveServer 40/40 each; MenuList consumers: Chrome WASM and production InteractiveServer 24/24 each.
- Overflow pointer regression fixed by removing the inherited Tooltip only from the icon-only trigger that already owns the menu Popover; named menu-button semantics and shared Popover/MenuList behavior remain. No public API was added. Direct .NET 10 patch references are 10.0.16 and quality gates reject older vulnerable references.
- Design: maintainer-delegated AI review is **AI REVIEWED · ACCEPTED WITH ADAPTATIONS**. Page 44 and the contract/light/dark/responsive boards were updated and read back in the owned Penpot file. Fluent 2 overflow's tab-like recommendation is deliberately adapted to the detached menu-button/MenuList owner model to preserve WAI-ARIA ownership. This is not an independent human designer signature or pixel-diff certification.
- Native accessibility evidence on source SHA `4916d47db38cfeff0d920270318929b3072ebdd5`: Windows 11 Pro / Edge 158 High Contrast Black and White each 35/35; NVDA 2026.3.2 live speech-engine events/transcript recorded for group, tabs, menu button, popup and hidden-tab selection. The host had no audio output device, so physical audible playback is not claimed. Narrator/VoiceOver are not claimed.
- Exact-head GitHub Actions for evidence/doc head `9b4a0cf73047049182a3d62ded34895c210aca25`: 14/14 workflows and 68/68 checks passed. This head adds evidence/docs/scripts only; TabList source was exercised at `4916d47db38cfeff0d920270318929b3072ebdd5`.
- Synchronized the task branch with `bluent-v3` BreadcrumbItem #511 in merge commit `f79667be`; preserved both tasks and regenerated combined component CSS. On the merged tree: Release build 0 warnings/errors, full suite 522/522, TabList renderer 7/7, quality contracts 51/51, docs/Skills/links pass, and fresh Chrome/WASM TabList 35/35 using real CDP pointer input.
- Keep the work unreleased and isolated: no stable `Dev`/`main`, 2.x packages, releases or deployments were changed.

## 2026-12-10 BreadcrumbItem #511 — implementation ready for review

## 2026-12-09 DropdownList #464 — implementation and delegated review

- Project #5 Status: **Review** (after PR #614 is marked Ready for review). Branch `v3/issue-464-dropdownlist` targets `bluent-v3`; implementation head `bc23ece0e6f791581143fd4965e65a5995b649ea`.
- Owned Penpot Page 82 has three editable boards marked **AI REVIEWED · DESIGN ACCEPTED (DELEGATED)** after the maintainer-requested delegated AI design/API parity review. This is not an independent human designer signature or pixel-diff certification.
- Implementation fixes one-way scalar `Value` display synchronization and cancels superseded virtualized active-item provider requests. Existing multi-value hydration from #463 PR #610 is retained.
- Focused renderer tests 13/13; Demo.Pages and Demo.SSR Release builds 0 warnings / 0 errors; full solution build 0 warnings / 0 errors; full .NET suite 508/508; DropdownList Chrome/Edge × WebAssembly/production InteractiveServer browser matrix 62/62; shared Button probe matrix 304/304. Exact implementation-head hosted CI: 63/63 checks passed.
- Explicitly not claimed: native Windows Contrast Themes, spoken Narrator/NVDA/VoiceOver acceptance, independent human design signature, pixel-diff certification or blanket WCAG certification. Per-option `Disabled` and type-ahead are outside the current public API.
- The task remains unreleased. No stable `Dev`/`main`/2.x source, NuGet package publication, release or deployment changes.


## 2026-12-09 MenuItem #517 — implementation checkpoint

- Project #5 Status is **In progress**. Work is isolated on `v3/issue-517-menuitem`, based on `bluent-v3` after #462 PR #611 merged as `d68c3335449bc3fa793ee9c1ed28f0497bf6fe0f`. No Dev/main/stable/2.x/package/release/deployment changes.
- Accepted design/API decision from 2026-12-07 is recorded in the owned Penpot Page 81 boards and `docs/v3/design/MENUITEM-DESIGN-AND-API-CONTRACT.md`. Direct parameters remain `Title`, `OnClick`, `ChildContent`, `Icon`, `Checked`, `Data`, `Href`; Checked stays visual-only, Data remains metadata passthrough. MenuList owns sibling traversal; MenuItem owns item state/activation; Popover remains the sole keyboard/portal/dismissal/focus owner.
- Implementation now applies a hard disabled guard, truthful `aria-disabled` to leaf and submenu trigger, removes active href for disabled links, filters conflicting structural attributes, retains safe accessible/data attributes and removes the redundant MenuItem-local keyboard handler. Disabled styling suppresses pointer activation while MenuList can still programmatically focus disabled entries.
- Showcase includes disabled leaf/submenu, Checked visual marker and native link. Canonical component docs, accepted contract, M51 migration entry and task Skill have been added.
- Local verification: MenuItem focused 7/7; Menu + MenuList 9/9; full Release suite **505/505**; solution/UI/Demo.Pages Release builds **0 warnings / 0 errors**; docs 0 findings; Skills 0 errors; 338 Markdown files; API inventory and diff checks pass; Popover bundle 32/32 and foundation 8/8.
- Real browser matrix: Chrome/Edge × Debug WASM/production-published InteractiveServer **27/27 per cell = 108/108**. Covers disabled leaf/submenu non-activation (click, Enter, Space, ArrowRight, hover), ARIA, visual-only Checked, native link, RTL and 320/390/1200 viewport. Four JSON reports and 24 PNG captures are retained under `docs/v3/quality/evidence/issue-517/runtime/`. Probe-owned headless browser trees were explicitly cleaned; no exact-run browser processes or temp profiles remain.
- Remaining gates: push and open PR to `bluent-v3`, then exact-head hosted CI (including the four-cell nested MenuItem probe), delegated technical review/acceptance, merge and only then close #517 / Project #5 Done. Native Contrast Themes, spoken screen-reader output, pixel-diff and independent third-party designer sign-off are not claimed.

## 2026-12-09 MenuList #462 — completed and integrated

- [PR #611](https://github.com/vrassouli/Bluent/pull/611) superseded the stale Draft #607 and was squash-merged into `bluent-v3` as `d68c3335449bc3fa793ee9c1ed28f0497bf6fe0f` from exact head `6d4a5a37a9712e6f95e56e1b2bed74187d984834`.
- Exact-head hosted CI: **14/14 workflows passed** after rerunning the transient Button Runtime failure; WebKit Portal Lab also passed on rerun. Delegated technical review was recorded as COMMENT, not a human APPROVE. Issue #462 is closed and Project #5 Status is Done.
- Local release gates at merge: solution build 0 warnings / 0 errors; full tests 498/498; Menu 5/5; MenuList 4/4; Chrome/Edge × Server/WASM MenuList runtime 304/304; real MenuList consumers 96/96; nested submenu viewport 60/60 with zero horizontal overflow at 320/390/1200 LTR/RTL; Popover bundle 32/32 and foundation compatibility 8/8.
- No stable Dev/main, 2.x package, release or deployment changes. Spoken Narrator/NVDA/VoiceOver, independent human design sign-off and pixel-diff certification are not claimed.
## 2026-12-07 Drawer #460 — completed

- PR #608 was squash-merged into `bluent-v3` as `450ab42cae662a43c46230be8d8afa68acafaea1` from final reviewed head `fb7c5abc8968f2d16b43477d23b627beeac6e221`. Issue #460 is closed as completed; GitHub Project #5 Status is verified **Done**; Epic #416 checklist and PR #608 completion notes are synchronized.
- Exact-head hosted CI: **55/55 checks succeeded** across 11 workflow runs; real compatibility-browser matrix: **30/30 jobs**. Local Release solution build: 0 warnings / 0 errors; full solution tests: 487/487; focused Drawer HtmlRenderer: 11/11; compiled CLR API contract: 18/18.
- Final local Chrome/Debug WebAssembly acceptance verified named dialog semantics, fixed header/footer and long-body scrolling, explicit service close, detached Popover Escape priority, nested Drawer close, scoped Dark/RTL, Tab/Shift+Tab containment and wrapping, and Escape focus restoration to the exact launcher.
- Penpot Page 77 and all three editable Drawer boards (anatomy/API; positions/sizes/themes; responsive/RTL/accessibility) were inspected and exported. Each visibly carries **AI REVIEWED · DESIGN ACCEPTED** under delegated technical/design review; no independent human designer signature is claimed.
- Explicit limits: native Windows High Contrast acceptance, spoken NVDA/Narrator/VoiceOver output, pixel-diff certification and an Edge-specific interactive keyboard/focus manual run are not claimed. One earlier browser diagnostic recorded an unidentified network 404 without a surfaced URL; no Blazor/JavaScript runtime exception remained after the callback fix.
- Scope boundary: merged only to the unreleased `bluent-v3` line. No `Dev`/`main`/2.x source merge, NuGet publication, stable release or deployment change.
## 2026-12-06 Menu #461 — active implementation checkpoint

- GitHub Project #5 Status remains **In progress**. Task branch `v3/issue-461-menu` targets `bluent-v3`; Draft PR [#601](https://github.com/vrassouli/Bluent/pull/601) is open and unmerged. No `Dev`, `main`, stable/v2.x, package or deployment changes.
- Source commit `956d161a` fixes the Edge/Server dismissal rebind race. Exact CI on that source commit passed: Interaction Source Contract 5/5, Menu Runtime 4/4 (Chrome/Edge × WASM/Server; 40/40 per cell), and Button Runtime 1/1. Local Release build 0 warnings/0 errors; .NET 472/472; Popover Chrome 91/91 Server and 122/122 WASM; Menu 40/40 in each Chrome renderer; Button 52/52 in each renderer. Commit `c5d023b0` refreshes Popover runtime reports/screenshots and evidence ledger.
- Menu root preserves the existing three direct parameters and inherited API, uses the single existing `MenuList role=menu`, managed Button disclosure and shared Popover lifecycle. RTL detached-surface direction, logical placement, keyboard root entry, accessible naming and focus behavior are covered. #462 MenuList, #517 MenuItem, #526 MenuDivider and #527 MenuItemGroup remain separately owned; no source/public API changes are made to them.
- Migration entry is **M46**; merged Overlay #458 is M45. Existing Figma boards remain **DRAFT · ENGINEERING PARITY CHECKED · MAINTAINER SIGN-OFF PENDING**. No independent designer approval or pixel-diff certification is claimed.
- Keep Project #5 **In progress** and PR #601 **Draft** until exact-head CI passes after synchronizing the latest `bluent-v3` base, the design-owner review is recorded, and the PR is accepted/merged. Native Windows Contrast Themes, native UI Automation and spoken Narrator/NVDA/VoiceOver evidence are not claimed.

## 2026-12-06 Overlay #458 — Done; squash-merged into bluent-v3

- GitHub Project #5 Status: **Done**. PR #602 squash-merged into `bluent-v3` as `e207d22d73e1bf8f76d9635eb1d242ee8e0db2ac` from exact task head `2c5a873c62d647320eeb75044ef820d5c3d33657`; Issue #458 is closed as completed. The delegated typography/technical decision is recorded. The wider post-first-18 queue remains paused.
- Implementation preserves Overlay's two direct parameters (`ChildContent`, `OnClick`) and inherited Bluent base/Tooltip surface. Replaced only the hard-coded scrim background with existing `--colorBackgroundOverlay`: Light 40% black / Dark 50% black. Fixed viewport, `--zIndexOverlay`, fade-in and reduced-motion behavior remain unchanged.
- Source-backed behavior: `OnClick` is attached to the generic root `div`; normal descendant click bubbling applies. The dedicated `/components/overlays` demo teaches consumer-owned `@onclick:stopPropagation`; DialogContainer keeps Overlay and Dialog as sibling layers; the current Dialog opt-in config exposes name/description, Escape and focus return. Drawer semantic/focus/Escape gaps are separately tracked in #460.
- Editable design: Figma fallback in the existing Bluent v3 working file; board `210:155`, component set `209:170`, four Light/Dark × Standard/Reduced variants, Light/Dark Dialog compositions, exact API/ownership inventory and editable 320/768/1440, RTL and forced-colors specimens. Supplementary specimens are explanatory diagrams, not pixel-scaled runtime captures. Typography decision: Figma uses Roboto only as an editor-preview fallback because Segoe UI is unavailable; product continues to use the Fluent Segoe UI-first `--fontFamilyBase` stack. Delegated design decision recorded; no separate human typography gate.
- Local verification: Sass build passed (existing dependency/import deprecation warnings only); Bluent.UI Release build 0 warnings / 0 errors; Demo.Pages Release build 0 warnings / 0 errors; Debug WASM demo host build 0 warnings / 0 errors; focused Overlay renderer tests 3/3; Overlay source/CSS/demo guard 6/6; docs contract 0 findings; Skills contract 7 reviewed / 0 errors; `git diff --check` passed.
- Real browser evidence: headless Chrome + Blazor WebAssembly Debug **21/21** assertions, zero uncaught runtime exceptions. Includes named Dialog role/name/description/aria-modal, Escape and focus return, in addition to theme tokens, Standard/Reduced motion, 320/768/1440 viewport coverage, RTL geometry, nested click propagation, explicit close, scrim dismissal and Dialog/Drawer sibling composition. Evidence: `docs/v3/quality/evidence/issue-458/`.
- Targeted native Windows High Contrast Black and NVDA Speech Viewer evidence is retained; the saved transcript is from the earlier MessageBox trigger, while the current named Dialog Escape/focus path is verified in the 21/21 browser probe. Final task head `2c5a873c62d647320eeb75044ef820d5c3d33657` passed **13/13 hosted workflows, zero failures, zero pending**; PR #602 squash-merged into `bluent-v3` as `e207d22d73e1bf8f76d9635eb1d242ee8e0db2ac`. Drawer semantics/focus/Escape remain tracked in #460. No `Dev`, `main`, 2.x, package, release or deployment changes.
- Follow-up: Drawer semantic/focus/Escape parity remains separately tracked in #460; no outstanding #458 acceptance work remains.

## 2026-12-05 — Card #452 (implementation complete; delegated technical review recorded; final CI pending)

- GitHub Project #5 Status remains **In progress** pending the documentation-only handoff commit CI and final merge. Task branch: `v3/issue-452-card`; Draft PR [#591](https://github.com/vrassouli/Bluent/pull/591) targets `bluent-v3`. Implementation/evidence head `5cf8aba12782eef2a280b361a49f1deaf79a227b` passed **56/56 hosted check runs**, including the `de-DE` and `fa-IR` SelectField browser checks; the current branch adds only a reviewed handoff/design-status sync and must pass exact-head checks before merge. No stable Dev/main or released 2.x source/assets/packages/deployments were changed.
- Implementation: Card root semantics distinguish static/composite (`group`), whole-surface `OnClick` (`button`), selectable (`checkbox` with `aria-checked`) and native `Href` link. Enter/Space keyboard activation is delegated through the packaged JS module. Disabled actions/links, tooltip keyboard discovery, reserved root attributes, logical RTL styling, Dark/forced-colors and reduced-motion styles are implemented. Contextual child actions remain in the accessibility tree and tab order while visually revealed on hover/focus.
- Demo: `/components/cards`, with composition, child actions, orientations, sizes, appearances, whole-card action, selection, native link, disabled, tooltip and long-content examples. Inline SVG preview artwork keeps the WebAssembly and published SSR hosts self-contained. Production InteractiveServer fixture: `/compatibility/cards-server`.
- Design: Penpot plugin tab for the correct Bluent v3 file was suspended. Used the authorized Figma fallback in the existing Bluent v3 working file; editable frames on existing page `14:2`: `161:2` anatomy/API, `161:79` appearance/density/theme, `161:145` interaction/a11y/RTL. All three boards are now labeled **AI REVIEWED · V3 PROPOSAL** following delegated technical review of the source API, interaction semantics, keyboard/focus, disabled state, composition, variants, RTL and responsive behavior. Roboto remains a temporary Figma preview because Segoe UI is unavailable; typography and pixel-diff parity are not approved. No existing Figma page was removed or repurposed.
- Local evidence (2026-12-05): focused Card HtmlRenderer tests **13/13**; full Release solution tests **427/427**; full solution Release build **0 warnings / 0 errors**; Bluent.UI, Demo.Pages and Demo.SSR Release builds **0 warnings / 0 errors**; Sass and TypeScript/webpack ESM/Global bundle builds pass; docs and Skill contracts pass with zero findings/errors.
- Real browser evidence: Chrome/Edge × WebAssembly/production-published InteractiveServer **96/96** (24 per cell). Checks include native callbacks, AX-tree roles/names, pointer/Enter/Space, checkbox selection, native link/disabled states, Tab order, focus-visible, 320px no-overflow, RTL, browser forced-colors/reduced-motion emulation and no app runtime/network errors. Four JSON reports and twenty PNG captures are retained under `docs/v3/quality/evidence/BLUENT-CARD-*`.
- Limits: screenshots are diagnostic, not pixel-diff certification. Browser forced-colors is not native Windows Contrast Themes; AX-tree checks are not spoken AT. Card owns no localized UI strings or culture-sensitive formatting, so culture-specific formatting coverage is not applicable; consumer-supplied text remains caller-owned. Delegated technical review is not an independent human sign-off. Native OS/AT and typography acceptance are not claimed. The implementation/evidence head `5cf8aba12782eef2a280b361a49f1deaf79a227b` passed all 56 hosted checks; the following documentation-only handoff update must pass its own exact-head CI.
- Next: complete the exact-head CI check, move PR #591 to Review, record the delegated technical COMMENT review (GitHub does not allow self-approval of an authored PR), and merge only into `bluent-v3` after required gates are green. Do not merge to stable branches or publish a package.
## 2026-12-05 ButtonGroup #451 — completed

- GitHub Project #5 Status: **Done**. Issue #451 is closed as completed; [PR #589](https://github.com/vrassouli/Bluent/pull/589) was squash-merged into `bluent-v3` at `4adc0cccc7c0ece6a6ba47a242230f7dcc715685`.
- The user explicitly delegated the task-level design/technical review. The three owned Penpot boards on page 73 were exported, visually inspected and compared with the implementation; all three display **DESIGN APPROVED · AI REVIEW**. This is delegated AI acceptance, not an independent human signature.
- Implementation: one direct ChildContent parameter plus inherited base API; root `role=group`; scoped logical seam/corner CSS; native child Button focus/action/toggle/disabled behavior; preserved Button/Popover split composition; no group-owned selection, roving tabindex, arrow-key handling, new JS or global tokens.
- Local evidence: full Release solution tests **417/417**; full Release build **0 warnings / 0 errors**; focused HtmlRenderer tests **3/3**; source/API contract **PASS**; Python contract regressions **12/12**; docs contract **0 findings**; Skills contract **0 errors**; Chrome/Edge × WebAssembly/production-published InteractiveServer **96/96** browser assertions.
- Exact-head hosted GitHub Actions: **56/56 successful**, including Compatibility Browser jobs **32/32**. Four evidence folders retain JSON reports and diagnostic PNG captures.
- Evidence limits: PNGs are diagnostic, not a reviewed pixel-diff baseline; forced-colors was browser-emulated, not native Windows High Contrast; spoken screen-reader/native AT acceptance is not claimed.
- Scope stayed on `bluent-v3`; no stable Dev/main, 2.x package, NuGet release or deployment changes. ButtonGroup v3 remains unreleased pending the separate v3 release decision.
- Next sequence item is **Card #452 (25/66)**, currently in Project #5 **Backlog**; it has not been promoted or started.

## 2026-12-01 Avatar #446 — implementation and four-cell browser evidence

- Task branch: v3/issue-446-avatar, based on bluent-v3; Project #5 Status remains In progress until a review PR is opened and accepted. The narrow exception to #552 is scoped only to this issue.
- Accepted delegated design: owned Penpot file b64f6665-c9ab-80b5-8008-c4ac99d9d000, page 68 a83e5da0-ea5e-8019-8009-07add3ecfeae, with three editable anatomy/API, size/fallback, and accessibility/theme/RTL boards.
- Implementation: single-layer Blazor-owned image fallback, root accessible-name precedence, native button only for OnClick/Popover, Tooltip keyboard reachability, InitialsSeparator plus obsolete InitialsSeperator alias, and preserved legacy sizes/shapes/colors.
- Local evidence: focused Avatar renderer tests 15/15; Chrome/Edge x WebAssembly/production-published InteractiveServer 80/80 (20 assertions per cell); eight desktop/320px screenshots and four JSON reports retained under docs/v3/quality/evidence/issue-446/.
- Native OS Contrast Themes and spoken Narrator/NVDA/VoiceOver were not run; browser forced-colors emulation and Chromium AX-tree checks are not native OS/AT certification.
- No merge to Dev/main, no 2.x changes, stable NuGet publication or deployment.
## 2026-12-01 Badge #445 — implementation and review evidence

- Task branch `v3/issue-445-badge`; integration PR [#582](https://github.com/vrassouli/Bluent/pull/582) targets `bluent-v3` only. Final tested task head: `80b8ba1970b13618d9fe6ca8bd1b7ab6f6068ccb`.
- **Delegated technical/product decision: ACCEPT.** The current Badge API/behavior and three editable Penpot proposal boards were accepted for this task under the maintainer delegation; no independent human signature is claimed.
- Local evidence: Release solution build **0 warnings / 0 errors**; full tests **372/372**; focused Badge renderer tests **9/9**; Chrome/Edge × WebAssembly/production InteractiveServer **60/60**; docs contract **0 findings**; Skill contract **0 errors**; Markdown links **280 files / 0 broken links**. Eight browser screenshots and four JSON reports are retained in `docs/v3/quality/evidence/issue-445/`.
- Exact final task-head hosted CI: **13/13 workflows and 56/56 check runs successful**, including Compatibility Browsers **30/30 jobs** and the `de-DE` / `fa-IR` culture-specific sessions.
- Penpot source: **Bluent v3 Design System**, Page 67 `a442c1f7-df34-80df-8009-075e82cc7deb`, with the Anatomy/API, variants/theme, and accessibility/RTL boards. Live visual review reconciled tooltip keyboard semantics and the #418 Danger foreground boundary. No PNG export/pixel-diff certification is claimed.
- Native OS contrast themes and spoken NVDA/Narrator/VoiceOver were not run and are not claimed. Danger text foreground remains owned by #418; the demo uses a dot-only swatch.
- PR #582 is the integration record for this task; its final merge result and the Issue / Project status transition are recorded on GitHub. This work is for the unreleased `bluent-v3` line only; no `Dev`, `main`, stable/v2 source, NuGet publication, stable release or deployment is included.
## 2026-12-01 FileSelect #444 — delegated product/design decision accepted; evidence complete

- Task branch v3/issue-444-fileselect; PR #581 targets bluent-v3. Latest previously pushed evidence head: 1b080e75c5867dc1c16ee96d9f25fdbb6e8a3bc6. Keep Draft until CI for the newest evidence commit is green; no separate human maintainer/designer approval is required.
- **Delegated product/design/maintainer decision: ACCEPT.** Per the user's explicit delegation, accept the current component composition, direct and inherited public API, aggregate file capacity policy, callback sequence, localization/ARIA/focus behavior, and reviewed Penpot visual direction. This is the operative task decision; it does not claim a separate human signature.
- Focused FileSelect tests **23/23**; full Release solution tests **363/363**; Release build **0 warnings / 0 errors**; docs contract **0 findings**; Skill contract **6 files / 0 errors**; Markdown link check **277 files**; Component Lab browser matrix **4/4**.
- Windows 11 + Edge actual native Open dialog/keyboard smoke passed; Windows High Contrast Black spot-check passed and settings were restored. NVDA 2026.3.0.58174 Speech Viewer on Dev01 / Windows 11 / Edge 158.0.4370.45 captured trigger/empty-state speech, single selection/removal, the MaxFiles=3 atomic overflow alert, valid 3/3 selection and 2/3 count after removal. See docs/v3/quality/evidence/BLUENT-FILESELECT-NVDA-EDGE-2026-12-01.json.
- Narrator and VoiceOver are not separate release gates for #444. No cross-reader parity, macOS/Linux native picker parity, exhaustive other-browser/native multi-picker behavior, consuming-endpoint upload security or full WCAG certification is claimed. These are scope boundaries, not pending human approvals or tasks for the user.
- Penpot Page 66: 209 text nodes reviewed; no text-box/board-bound overflow. Existing AI REVIEWED · V3 PROPOSAL board badges remain archival provenance; the delegated ACCEPT decision is operative. The Penpot MCP connection was unavailable during this final update, so do not claim badge edits.
- No stable Dev/main/2.x code, NuGet publication, release or deployment. Keep Issue #444 In progress until PR #581 is integrated into bluent-v3.

## 2026-11-29 Issue #418

## 2026-11-29 Issue #418 — Foundation completion readiness

Issue [#418](https://github.com/vrassouli/Bluent/issues/418) follow-up completion is ready for maintainer review on isolated branch `v3/issue-418-completion` targeting `bluent-v3`; physical GitHub Project #5 Status is **Review** (unmerged, unreleased; `Dev`/`main`/`2.x` untouched).

- **D1–D5 contracts:** `_v3-token-contract.scss` locks the 9 public `bluent.color.*` aliases, 3 first-wave semantic text aliases, all 40 per-brand Dark foreground values (`>= 4.6:1`, min `4.6001:1`), and Focus Option A (`data-bui-v3-focus-mode` / `data-bui-v3-focus-host` + `forced-colors: active` `Highlight`) strictly inside `[data-bui-v3-tokens]` without mutating legacy `--color*` themes. Shipped CLR APIs (`PortalThemeScope`, `DialogConfigurator`, `Popover.SurfaceRole`/`SurfaceAriaLabel`/`SurfaceAriaLabelledBy`) remain intact with zero regressions across Components 01–14 (`#428–#441`).
- **Penpot:** `Bluent v3 Design System` (`b64f6665-c9ab-80b5-8008-c4ac99d9d000`, rev `927`) Pages 45, 52, 53, 54, and 55 (7 boards) reconciled, PNG-inspected, and marked `AI REVIEWED · READY FOR SIGN-OFF`; live TokenSet audit **1,285/1,285 PASS**.
- **Verification:** Release build `-warnaserror` **0 warnings / 0 errors**; `.NET` tests **317/317**; `#418` Python contract/contrast/focus suites **105/105**; generators `--check` PASS; docs contract **0 findings**, Skills **6/6**, Markdown links clean; real-browser Popover D5 `Accessibility.getFullAXTree` + live refresh + keyboard `Enter`/`Escape` **83/83 per cell (332/332 total)** across Chrome/Edge × WebAssembly/Published InteractiveServer.
- **Gate transfer:** Non-automatable human/OS gates (spoken Narrator/NVDA/VoiceOver, physical keyboard hardware, custom Windows Contrast Themes, native Safari.app, OS Persian IME) are explicitly transferred to `#427`, `#457`, and `#459`. See `docs/v3/tokens/ISSUE418-COMPLETION-READINESS-2026-11-29.md`.

## 2026-11-29 OtpField #441 — completed and merged

Issue [#441](https://github.com/vrassouli/Bluent/issues/441) is **closed as completed**. [PR #572](https://github.com/vrassouli/Bluent/pull/572) was accepted under the user's delegated maintainer review and squash-merged only into `bluent-v3` at `573d424fdda909f652525128f38ab88555430ae7`. Physical GitHub Project #5 Status is **Done**. The component remains unreleased until the wider v3 release process. No stable Dev/main, v2.x package, release, or deployment was modified.

- Source & styling: unified EffectiveLength = Math.Max(1, Length) across Razor, C#, and TypeScript; OtpFieldResources (en + fa-IR); caller aria-label/aria-labelledby precedence; ASCII/Persian/Arabic-Indic digit normalization preserving leading zeros; data-otp-managed="blazor" preventing autoInit.ts hijacking; OptFieldInterop explicit SyncAsync() and JS dispose(); no synthetic init events or pre-populated AutoSubmit; single-event typing/Backspace/Delete/paste + Home/End navigation; responsive 320px layout, disabled/invalid, forced-colors, and prefers-reduced-motion with component-local shipped CSS variables only (0 --bui-v3-* aliases).
- Design & docs: Penpot **Bluent v3 Design System** (b64f6665-c9ab-80b5-8008-c4ac99d9d000) Page 64 (3df8c534-8deb-803d-8009-04b6e8619709); docs/components/otp-field.md, docs/v3/components/otp-field.md, docs/v3/design/OTPFIELD-DESIGN-AND-API-CONTRACT.md, migration M28, .agents/skills/bluent-v3-otpfield/SKILL.md, router/index, and CHANGELOG.md. Independent visual review exported all three Penpot boards, fixed two title collisions (34px titles; Themes title frame 1080px), and rechecked one-line title layout, subtitle alignment and board bounds. All three Penpot Page 64 boards were exported and visually inspected; 174 text nodes, zero out-of-board text bounds, 34px one-line titles and aligned subtitle baselines. Boards remain AI REVIEWED proposals; delegated technical/visual acceptance is not claimed as separate human/third-party design approval.
- Verification: Bluent.UI, Bluent.UI.Demo.Pages, Bluent.UI.Demo.SSR Release builds **0 warnings / 0 errors**; tests **317/317**; Chrome/Edge × WebAssembly/InteractiveServer **84/84** (21/21 per cell, 0 failures/errors/network failures; browser-emulated forced-colors checks media-query activation and `CanvasText` border mapping separately from reduced motion); docs contract **0 findings**; Skills contract **6/6**; Markdown links **266 files**. Native Windows 11 High Contrast visual mode was activated and observed against the live OtpField probe (visible cell boundaries and focused-cell system cue); original OS settings were restored (`HighContrast=false`, `Flags=126`). Narrator-launched native Windows UIA inspection covered 119 nodes and verified OTP group/per-digit names and disabled states. Spoken Narrator output was not captured/listened to; NVDA/VoiceOver and native OS clipboard/autofill remain unverified. Final exact-head Actions on `bb0785f88599f9c9aab8fbcdbfe96b962bb82568`: **13/13 workflows passed**; Compatibility Browsers 30/30, Real Browser Lab 4/4, Component Lab 4/4, Interaction Source 5/5, Button Runtime 1/1, Baseline 2/2.
## 2026-11-28 MaskedField #440 — implementation and PR handoff

Issue [#440](https://github.com/vrassouli/Bluent/issues/440) is tracked in GitHub Project #5 on isolated branch `v3/issue-440-maskedfield`. PR [#571](https://github.com/vrassouli/Bluent/pull/571) is Ready for review against `bluent-v3`; Project #5 Status is **Review**. It remains open, unmerged and unreleased. No stable Dev/main, v2.x package, release or deployment was modified.

- Source: MaskedField has a bounded regex-like parser, formatted-string value pipeline, UTF-16 caret/selection mapping, literal-aware insertion/deletion, paste/selection replacement, last-accepted-value rollback and real inherited BindValueEvent support. The v3 default is onchange; explicit oninput retains live updates. DateField/TimeField forward their event selector.
- Shared compatibility: TextField's legacy four-argument setTextSelection helper call remains supported by a backward-compatible TypeScript overload. The probe exercises TextField digit normalization and caret preservation as a separate cross-component regression.
- Documentation: canonical v3 component record, Fluent 2 design/API contract, migration M27, component router, Skills index, task-specific Skill and Unreleased changelog are connected. The 2.x component reference is unchanged.
- Full Release solution tests: **306/306**. Bluent.UI Release build: **0 warnings / 0 errors**. Demo.Pages Release build: **0 warnings / 0 errors**. JS ESM/Global bundles and browser probe syntax pass.
- Browser evidence on exact head `7068664250ec4c19a8b25b02a40a1614a2393d71`: Component Lab **4/4** (Chrome/Edge × WebAssembly/InteractiveServer); Real Browser Lab **30/30** plus SelectField `fa-IR`/`de-DE` **2/2**; Compatibility Browser **4/4**; Real Popover **5/5**; Firefox and WebKit portal checks passed. All browser assertions passed without runtime errors, unhandled exceptions or application HTTP failures. JSON and PNG evidence is retained under docs/v3/quality/evidence/BLUENT-MASKEDFIELD-*.
- Docs contract: **0 findings**; Markdown links checked in **264 files**. Penpot page 63 and three editable boards are AI REVIEWED proposals, not independent maintainer approval. Native OS contrast, spoken screen-reader and OS IME acceptance are not claimed.
- Exact-head hosted GitHub Actions on `7068664250ec4c19a8b25b02a40a1614a2393d71` are fully green: Release/five-package quality, Docs, Skills, package boundary, Interaction Source, Public Component Census, Button Runtime, Component Lab **4/4**, Compatibility **4/4**, Popover **5/5**, Real Browser Lab **30/30 + 2/2 cultures**, Firefox and WebKit. No failed or pending PR checks remain. PR #571 is Ready for review and Project #5 Status is Review; keep Review until accepted merge into `bluent-v3`, then mark Done.
## 2026-11-28 TimeField #439 — ready for review

Issue [#439](https://github.com/vrassouli/Bluent/issues/439) is in **Review** in GitHub Project #5. PR [#570](https://github.com/vrassouli/Bluent/pull/570) is Ready for review against `bluent-v3` on isolated branch `v3/issue-439-timefield`; the component remains unreleased and the PR is not merged.

- Typed API: `TimeField<TValue>` supports `TimeOnly`, `DateTime`, `TimeSpan` and nullable variants. Clock values are zero-padded 24-hour `HH:mm[:ss]`, using the configured culture separator; TimeSpan is an invariant elapsed-duration format with negative values and day prefix. DateTime edits preserve calendar date and Kind. `BindValueEvent` is forwarded to MaskedField.
- Focused TimeField .NET tests **56/56**; full Release solution tests **275/275**; Bluent.UI and Demo.Pages Release builds **0 warnings / 0 errors**.
- Current-source Chrome/Edge × WebAssembly/production-published InteractiveServer **84/84**; Component Lab Chrome+Edge **580/580**. Browser reports include Chromium AX name/invalid/description semantics and responsive, culture, addon, disabled and binding cases.
- Native Windows 11 Pro build 28000 / Edge 158 High Contrast Black **20/20**, actual native forced-colors active, text/field edge **16.29:1**, OS flags and scheme exactly restored. Narrator Speech Recap captured five value types/locales and the required-error utterance. Scope limitations (no NVDA/VoiceOver, extra schemes, full keyboard or WCAG certification) are explicit.
- Docs/Skills/Component Lab regression gates passed; native and browser evidence is retained under `docs/v3/quality/evidence/BLUENT-TIMEFIELD-*`.
- Owned Penpot file **Bluent v3 Design System**, page 62 `e9bc1d7c-fd28-80dc-8009-038ef99e5d8a`; all three boards were reviewed under the user's delegation and now read **AI REVIEWED**. Saved version: `TimeField #439 · AI design review · 2026-11-28`. The design-to-source crosswalk is `docs/v3/quality/evidence/BLUENT-TIMEFIELD-DESIGN-REVIEW-AND-PARITY-2026-11-28.md`. This is delegated AI review, not a separate human/third-party approval or pixel-diff certification.
- Hosted exact-head CI passed **12/12 workflows** on source head `94ef1ad00d76653b2897ba580dc40a3657840a3f`; rerun is required on the final documentation-only commit.
- Task remains **unreleased**. Do not mark Done until PR #570 is accepted and merged into `bluent-v3`. No stable Dev/main or 2.x code, package, release or deployment changed.


## 2026-11-28 DateField #438 — review-ready checkpoint

Issue #438 is in **Review** in GitHub Project #5. PR [#569](https://github.com/vrassouli/Bluent/pull/569) is open and Ready for maintainer review against `bluent-v3`; task branch `v3/issue-438-datefield`; exact reviewed head `895814f286048a4de306c0758bbd0d0453458b5e`. Hosted exact-head GitHub Actions completed **13/13 workflows successfully**, with Real Compatibility Browsers 32/32 jobs. The PR is not merged and the v3 component is unreleased.

- Release solution build with warnings as errors: **0 warnings / 0 errors**; complete Release tests **219/219**; focused calendar render semantics **8/8**.
- DateField current-source Chrome/WebAssembly **41/41** and production-published InteractiveServer **41/41** (**82/82 total**), no browser exceptions.
- Component Lab source contract **18/18**; live Chrome/WebAssembly Lab **290/290**, all eight DateField cards rendered, latest Small/Medium/Large and StartAddon assertion passed; owned browser cleanup **11/0**; acceptance regressions **12/12**.
- Docs contract **0 findings**; Skills contract **6 files / 0 errors**; Markdown links **257 files**.
- Full public API/inherited-member inventory, runnable-scenario mapping and non-interactive classification: `docs/v3/quality/evidence/BLUENT-DATEFIELD-PUBLIC-API-COVERAGE-2026-11-28.md`. It keeps the wider #421 Component Lab row honestly marked `representative_only`.
- Penpot page 61 and all three design boards were self-reviewed against source and runtime captures. No concrete visual, layout, parser/range, binding, public-contract or migration blocker was found. This is agent technical review, not independent human approval.
- The 1440×1200 live `/component-lab` product-context screenshot is documented with SHA-256 `d7064d7445dd102f0ed97a9cb0b383cae0f838289f8b04909377edec574543e8`. Targeted Windows Narrator/Chrome speech confirms field label/value, popup/grid, Escape close/trigger restoration and ArrowRight 18→19 Oct; UIA confirms Right/Down/Left/Up focus 18→19→26→25→18. NVDA and VoiceOver were not run; no cross-screen-reader certification is claimed.
- Native Windows High Contrast Black/White visual checks passed previously with settings restored. Browser forced-colors/reduced-motion emulation is documented separately.
- The canonical `/components/fields` route retains a separate unrelated `NumericField<float>` cast/render failure. DateField acceptance uses its isolated browser fixtures and the working `/component-lab` product route.

No stable `Dev`/`main` or 2.x code, package, release or deployment is changed. Do not mark the issue Done or merge before acceptance/merge into `bluent-v3`.

Historical sprint/relaunch detail that previously accumulated here is preserved in [`PROJECT-HISTORY-2026-08-29.md`](PROJECT-HISTORY-2026-08-29.md) and in the versioned sprint plans under `.bluent/sprints/`.

## 2026-11-24 #418 engineering closeout and acceptance-review board

Latest verified pushed head `be88e1283e2d41f776d62a68e84eaa4d2d36e639` (13/13 workflows passed) on `v3/issue-418-design-tokens` has **13/13 exact-head GitHub Actions workflows completed successfully**, zero failures and zero active jobs. PR [#500](https://github.com/vrassouli/Bluent/pull/500) remains OPEN/unmerged with merge state CLEAN and no formal approval decision. The working tree was clean before this documentation refresh.

The two pending engineering follow-ups from the prior checkpoint are now complete and verified:

- The owned-browser cleanup is bounded to 8 seconds, scoped to the unique temporary profile path and followed by a fresh process inventory. Alpha-host Chrome passed 84/84 with zero leftovers; cleanup regression tests passed 24/24.
- Label Info readiness waits for the surface to show, the trigger to expose `aria-expanded=true`, and actual focus to reach the Info surface before the existing focus/no-trap assertions run. Source audit and negative regression coverage pin that condition. Chrome/Edge × en-US/fa-IR local runs passed 72/72; all four hosted Label Info jobs pass on the latest head. The Edge/WASM alpha-host probe passed 1,179/1,179 locally.

Other focused local checks: Label contract 11/11; Popover JS bundle 26/26; native HC evidence guard 7/7; #418 review contract 22/22; validation-text contrast tests 13/13; token-preview contrast 15/15 locally and on exact-head hosted Token Contract CI; generator `--check`; docs contract 0 findings; Markdown link scan 243 files; `git diff --check`.

The editable [#418 acceptance-review board / DRAFT](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc?node-id=132-2) remains on Figma page 14:2, frame 132:2 (1540 × 1769; 7 sections; 76 editable text nodes). A second [17-role semantic evidence and scope register / DRAFT](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc?node-id=134-12) is on the same page, frame 134:12 (1540 × 2463; 17 role instances, one shared row component, 127 editable text nodes). It records 3 first-wave candidates, 2 restricted roles and 12 deferred roles, each with source alias, bounded consumer scope and open gate. Both frames are in the repository-authorized independent Bluent v3 Figma fallback because Penpot was frozen; they are decision aids only, not canonical Penpot sign-off, maintainer approval or a final token library.

The measured contrast results remain scoped: 60/60 formal neutral-base text pairs pass 4.5:1 (minimum 5.2036:1); the separate 2,180-pair opaque-host diagnostic has 834 passes and mixed failures; 16 alpha/transparent surfaces are excluded from simple arithmetic. Forty Dark foreground values meet the 4.6:1 preview target on opaque Dark NeutralBackground1 (minimum 4.6001:1), but all remain unapproved candidates. The taxonomy remains 46 roles: 16 source, 17 semantic and 13 component.

Still open: page 45 and page 55 design review; the final semantic-token allow-list and production CSS alias spellings; Focus/Portal/Dialog public API contract; broader native Windows Contrast Themes including High Contrast Black and user-defined themes; physical-keyboard and UI Automation evidence; spoken Narrator/NVDA/VoiceOver acceptance; native Safari.app/SafariDriver; Persian OS IME composition/caret/selection and cross-platform font metrics. The limited Windows HC White probe does not cover these. No production CSS/API activation or stable/release/package/deployment action is included.

Issue #418 stays **In progress**, PR #500 stays **open/unmerged**, and #438 DateField stays **Backlog**. Do not merge or close #418 until its full criteria and design/native/public-contract gates are satisfied. See [the 2026-11-24 acceptance checkpoint](../docs/v3/tokens/ISSUE418-ACCEPTANCE-CHECKPOINT-2026-11-24.md).
## 2026-11-23 current v3 task and foundation status

**#418 Design Tokens — In progress.** Active branch `v3/issue-418-design-tokens`; PR [#500](https://github.com/vrassouli/Bluent/pull/500) targets `bluent-v3`, remains open/unmerged and has no formal APPROVED review. Last fully green exact-head checkpoint `31b23c9975da602f7f449df337c7c4a3dace11f4` passed GitHub Actions **13/13 workflows, 0 failed, 0 active**, including the `de-DE` and `fa-IR` Chrome/InteractiveServer SelectField culture sessions. The subsequent docs-sync head `39dfdf7f268cc47ec3c5636dd975cd85d7ea9158` exposed a Chrome/WASM alpha-host probe teardown race: all 80 computed CSS samples passed, but the cleanup check exited 17 after its one-shot 200ms delay while the owned browser process was still shutting down. The follow-up uses bounded 8-second polling restricted to the unique temporary profile path, then takes a fresh final process inventory; local Chrome rerun passed 84/84 with zero leftovers and cleanup regression tests passed 24/24. Exact-head hosted CI for this follow-up is pending. Local checks: validation-text tests 13/13; #418 review contract 22/22; token preview contrast 13/13; generator `--check` PASS; token preview contrast audit 360 diagnostics with no unexpected issues; docs contract 0 findings; Markdown links 242 files; `git diff --check` PASS. The validation foreground audit retains 60/60 neutral-base 4.5:1 pairs (minimum 5.2036:1) separately from 2,180 exhaustive opaque-background diagnostics; 16 non-opaque/alpha/transparent backgrounds are listed separately. The source foreground is not universal across brand/inverted/stateful hosts, and `semantic.text.validation` remains review-only outside the 17-role schema/public allow-list. Project #5 keeps #418 In progress and #438 DateField Backlog. Penpot page 45 remains DRAFT with its principal contrast board REVIEW REQUIRED; page 55 remains DRAFT; pages 52–54 continue to describe selected prototype directions, not approved public contracts. Native Windows Contrast Themes for Dialog/Popover and unsupported Focus hosts, spoken AT, native Safari.app/SafariDriver and Persian OS IME composition/caret/selection remain open. Current detailed record: [#418 acceptance checkpoint 2026-11-23](../docs/v3/tokens/ISSUE418-ACCEPTANCE-CHECKPOINT-2026-11-23.md). No production CSS/API activation, stable Dev/main change, NuGet publication, release or deployment has occurred.

The maintainer delegated the remaining design choices, and the selected directions are recorded in `docs/v3/tokens/FOUNDATION-REVIEW-DECISIONS.md` and the schema `reviewPolicy.selectedDecisions`: **Option B** public vocabulary (`bluent.color.*` plus individually approved `bluent.semantic.*`; source/component namespaces remain internal/private); **Option A** same-host Focus metadata; **Option A** Dialog owner context through the existing configuration builder; 40 generated Dark foreground values as preview-only targets for four roles on opaque Dark NeutralBackground1; and the narrow existing Danger boundary. These choices resolve the direction questions, not design sign-off or production approval.

Penpot page 45 remains DRAFT with its principal contrast board REVIEW REQUIRED; page 52 records Option B selected / preview-only; page 53 records Focus Option A selected / preview-only; page 54 records Dialog/Popover Option A selected / acceptance open; page 55 remains DRAFT with exact Dark values unapproved. These states are confirmed by the 2026-11-23 live read-only Penpot inspection at file revision 885. Do not promote any board status by inference. Public API spelling/signatures, production `--bui-v3-*` aliases, native Dialog/Popover Contrast Themes and spoken AT, unsupported Focus hosts, engine/lifecycle and visual acceptance remain open. No production CSS or stable asset changed.

Historical delegated-decision verification (2026-11-16; superseded for current status by the #418 checkpoint above): the full Python quality suite then passed 405/405; token preview and scoped-brand generators passed `--check`; the v3 docs contract had 0 findings; the Skills contract had 0 errors; Markdown links were checked in 226 files; `git diff --check` was clean; and the then-current pushed commit had exact-head GitHub Actions 12/12 success. The 360-item contrast audit intentionally retains source gaps; it is not blanket WCAG/AT certification. Engineering checks do not substitute for editable design review. The temporary Penpot-access Blocked state was superseded on 2026-11-17 when the source-owned Penpot file became accessible again; #418 is currently In progress.

**#418 Dark-matrix and hosted CI — 2026-11-20:** the probe now changes theme through the actual Blazor native button and waits for rendered state. Chrome/Server, Chrome/WASM, Edge/Server and Edge/WASM passed locally (1178/1178, 1179/1179, 1178/1178, 1179/1179), and the same four hosted Real Browser Lab cells passed on exact head 9c5ec655. Exact-head GitHub Actions are 13/13 green, including Compatibility 30/30, Component Lab 4/4, Popover 4/4 and Firefox/WebKit. The full detail and native-environment limits are in the [2026-11-20 acceptance checkpoint](../docs/v3/tokens/ISSUE418-ACCEPTANCE-CHECKPOINT-2026-11-20.md).

**#418 — 2026-11-21 namespace taxonomy follow-up:** the 9 `bluent.color.*` palette roles vs 7 `bluent.source.*` context-constrained roles now have a deterministic written classification rule and fixed name-to-CSS allow-list regression. Local checks: #418 review contract 22/22, token contrast 13/13, generator drift PASS, source contrast audit 360/360, docs 0 findings, Markdown links 239 files. No token schema/API/CSS/public allow-list changed. PR #500 is still open; the fresh exact-head hosted CI and page-45/page-55 maintainer review remain required. Details: [2026-11-21 checkpoint](../docs/v3/tokens/ISSUE418-ACCEPTANCE-CHECKPOINT-2026-11-21.md).


**#418 — 2026-11-23 validation-text host boundary and CI completion:** the existing `.validation-message` foreground remains `--colorPaletteRedForeground1`. Its neutral-base audit passes 60/60 pairs (minimum 5.2036:1); the exhaustive 2,180-pair diagnostic matrix across all 109 additional opaque backgrounds shows it is not universal across brand/inverted/stateful hosts. Sixteen non-opaque/alpha/transparent backgrounds are reported separately. The focused validation-text tests pass 13/13 and #418 review contract 22/22. Current PR head `e6e0e58f0fd8cc9b7ba92a8b71e47472cfdd0d25` now has **13/13 exact-head GitHub Actions workflows successful**, including the `de-DE` and `fa-IR` culture sessions. `semantic.text.validation` remains review-only and is not added to the schema or production CSS. Native/design/public-contract acceptance remains open; #418 stays In progress and PR #500 stays open/unmerged. Details: [2026-11-23 checkpoint](../docs/v3/tokens/ISSUE418-ACCEPTANCE-CHECKPOINT-2026-11-23.md).


**#421 Component Lab:** the reusable platform contract was explicitly accepted by the maintainer and PR #557 merged into `bluent-v3` at `c9ccbfc74f9bdb8130e1dcd2a895a0ff177912a1`. Project #5 still shows #421 In progress only because the wider 66-family coverage ledger remains open; that ledger is not a blocker to an individual component task.

**#433 NumericField — Done:** PR #563 merged into `bluent-v3` on 2026-11-16 (merge commit `f3c87255e7a9846e8e5c6f0a9f8ce78909f849a6`), Issue #433 closed completed and Project #5 set to Done. Final evidence: Release build 0 warnings / 0 errors; .NET 97/97; focused value pipeline 27/27; browser 160/160; all 8 exact-head workflows passed. It remains unreleased; no stable Dev/main, NuGet publication or deployment occurred.

**#434 Checkbox — Done:** Project #5 now records Done; its v3 implementation, reference, demo/QA artifacts and task Skill are present on `bluent-v3`. The earlier 2.x mixed-state and 30-vs-12 Fluent audit below is historical input to the accepted component work, not its current status.
**#435 Switch — Done; #436 RadioGroup — Done; #437 SelectField — Done:** all three are recorded Done in Project #5 and their v3 implementation/evidence now exists on the current `bluent-v3` base. Their family-specific acceptance does not approve the global #418 production token/API decisions.
**#438 DateField — Backlog:** source audit has identified DateClass propagation, typed Min/Max enforcement, YearSelect parsing/mask consistency and calendar-trigger accessible naming gaps. No DateField v3 implementation has started; it remains gated by #418 and its own Ready/design acceptance.

DateField's downstream Foundation dependencies are now recorded in [the #418 consumer audit](../docs/v3/tokens/DATEFIELD-FOUNDATION-DEPENDENCY-AUDIT.md) and linked from Penpot page 52 (comment #5). The separate readable validation-text semantic remains a review candidate only; #438 stays Backlog, with no component/API work started. The existing shared .validation-message source uses --colorPaletteRedForeground1; a new audit now verifies 60/60 contrasts across the 20 brand/mode themes on NeutralBackground1/2/3 (minimum 5.2036:1). This is neutral-surface evidence only, not public semantic approval or native forced-colors/AT acceptance.
**#421 Component Lab:** platform slice accepted/merged; Project #5 remains In Progress for the wider 66-family ledger. Its 18 representative Lab specimens are not a count of final accepted families and must not be used to infer per-family completion.

No v3 work in this checkpoint changes stable `Dev`, `main`, released 2.x assets, NuGet packages or deployments.
## Parallel v3 foundation (isolated development)

**Epic:** [#416](https://github.com/vrassouli/Bluent/issues/416), all work in the protected `bluent-v3` integration branch and issue-specific task branches. **Stable `Dev`, NuGet and deployments remain untouched.**

**#417 CSS architecture:** [ADR D1–D5 accepted 2026-10-11](../docs/v3/architecture/ADR-0001-styling-boundaries.md), [PR #498](https://github.com/vrassouli/Bluent/pull/498) merged into **`bluent-v3` only** (squash `3988195e`), GitHub Project **Done**, issue closed. [Browser CSS probe](../scripts/quality/probe_v3_consumer_css_overrides.py), [published SSR smoke](../scripts/quality/probe_v3_ssr_publish.ps1) and [migration compatibility risks](../docs/v3/architecture/css-migration-impact-ledger.md) underpin the accepted architectural direction. This does **not** approve exact final #418 token names, general Fluent parity or runtime accessibility.

**#419 editable design library:** [Review PR #499](https://github.com/vrassouli/Bluent/pull/499) contains an independent project-owned `Bluent v3 Design System` Penpot file and verifiable linked Fluent source/library research. The imported `Microsoft Fluent 2 Web (Community)` remains read-only. [Working Penpot manifest](../docs/v3/design/penpot-workspace.manifest.json): 27 editable pages, 65 core native variants + 16 research fixtures and alignment/RTL/size stress evidence. Issue #419 remains **Review**, not Done; accept/merge only to `bluent-v3` following review.

**#418 token system:** The isolated task branch and PR remain active. Penpot access is restored and the source-owned decision boards are available. The selected Option B / Option A / Option A directions are recorded in `docs/v3/tokens/FOUNDATION-REVIEW-DECISIONS.md` and aligned with pages 52–54; this does not approve production aliases or public API signatures. Native spoken AT/OS/IME acceptance, page-45 final review and exact public-token/API allow-list remain open. See the current checkpoint at the top of this file and the dated handoff below.

**Design rule:** use [Penpot first / Figma authorized fallback](../docs/v3/PENPOT-WORKFLOW.md), record real design file/page/variant IDs in relevant issue/PR. The original [Microsoft Fluent 2 Web Figma reference](https://www.figma.com/design/UxJ11V0c8TI8aaSVpdKeQD) must not be edited. Independent editable [Bluent v3 architecture Figma research](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc?node-id=14-3) is supplementary, not final font/token/browser design sign-off.

**GitHub workflow:** [Backlog → Ready → In progress → Review → Done](../docs/v3/ISSUE-WORKFLOW.md). No task automatically merges to `Dev` before the complete v3 epic is accepted and separately authorized.

## Current Phase

**Phase:** AI readiness and consumer usability
**Current Work:** Issue #406 — canonical Bluent consumer skill
**Status:** Implementation and acceptance evidence complete; PR review-readiness confirmation in progress
**Working Branch:** `docs/issue-406-consumer-skill`
**Pull Request:** [#407](https://github.com/vrassouli/Bluent/pull/407) — Draft pending final evidence-only CI
**Tracking Issue:** [#406](https://github.com/vrassouli/Bluent/issues/406)
**Product/API Gap Backlog:** [#411](https://github.com/vrassouli/Bluent/issues/411)

## Current Outcome

- `.agents/skills/bluent/` provides a portable, retrieval-oriented Bluent-first consumer skill.
- Canonical documentation remains the API/behavior source of truth; the skill is a router rather than a duplicated encyclopedia.
- The source-reconciled consumer inventory contains 65 retrieval families and all 65 are source verified:
  - 57 `Bluent.UI` families;
  - 2 Charts families;
  - 2 Diagrams families;
  - 4 Utilities families.
- `docs/components/consumer-api-surface.md` classifies service/container/helper/configuration APIs separately from ordinary component families.
- `scripts/quality/check_consumer_skill.py` deterministically checks main-UI source/inventory drift, required skill structure, and canonical index routes in Quality CI.
- `samples/Bluent.TaskExamples` contains representative dogfood scenarios, including Tree selection/DnD contracts and Utilities busy-indicator registration/usage.
- `docs/ai/bluent-consumer-skill-dogfood.md` records scenario coverage and runtime boundaries.
- `docs/ai/issue-406-acceptance.md` maps #406 acceptance criteria to repository evidence.
- Product/API/runtime/accessibility defects discovered during verification are tracked in #411 instead of being silently changed in #406.

## Validation State

Quality run #199 and Release packages run #546 both passed on PR head `d6b8176e5e30ee96340344287baf6338e6a55dd0` after the complete implementation, inventory/link reconciliation, dogfood work, project-state refresh, and acceptance audit.

Quality #199 verified:

- tool/solution restore;
- zero-warning Release solution build;
- canonical TaskExamples compilation and the DrawerContent collision negative control;
- consumer-skill coverage/drift validation;
- solution tests;
- release-tool tests;
- packing/validation of all five public packages;
- local Markdown-link validation;
- workflow YAML parsing;
- focused rendered accessibility checks;
- changed-line whitespace validation.

Release packages #546 verified the exact-ref Release build/tests, all five packages, package metadata/dependencies, deterministic release notes, and artifact upload. NuGet publication and GitHub Release jobs remained skipped; no package, tag, or release was published.

This commit only records the resulting evidence/state. One final CI pass on the evidence-only head is required before changing PR #407 from Draft to review-ready.

Existing runtime evidence in `docs/compatibility/hosting-and-render-modes.md` verifies representative Drawer, Popover, Tooltip, Chart, Diagram, navigation, disposal, overlay, and DOM-measurement behavior in the named interactive modes. That evidence must not be generalized into component-wide/browser-wide accessibility guarantees.

## Current Operational Files

- `.bluent/HANDOFF.md` — immediate #406 continuation instructions.
- `.bluent/QUALITY.md` — validation vocabulary, baseline policy, and #406-specific gate.
- `docs/components/inventory.md` — current 65-family consumer retrieval ledger.
- `.agents/skills/bluent/SKILL.md` — portable skill entry point.
- `.agents/skills/bluent/COMPONENT-INDEX.md` — targeted family routing.
- `docs/components/consumer-api-surface.md` — non-component consumer API classification.
- `docs/ai/bluent-consumer-skill-dogfood.md` — dogfood scenario matrix.
- `docs/ai/issue-406-acceptance.md` — acceptance evidence audit.
- `docs/compatibility/hosting-and-render-modes.md` — runtime/render-mode evidence.

## Remaining #406 Work

1. Confirm Quality and Release-package workflows on this evidence-only head.
2. Refresh PR #407 with exact final-head workflow evidence and mark it review-ready if those checks pass.
3. Keep runtime-sensitive limitations explicitly bounded where browser evidence is absent.
4. Keep #411 open for product/API gaps found during or after the skill work.
5. Do not merge PR #407 or close #406 as part of the implementation task.

## Working Agreement

- Do not invent public APIs, support claims, render modes, assets, or accessibility behavior.
- Keep canonical docs authoritative and the consumer skill retrieval-oriented.
- Prefer Bluent components for user-facing interactive UI where Bluent has a suitable equivalent.
- Preserve public API consistency; product/API fixes discovered while documenting #406 require separate approval/work.
- Record validation at the evidence level actually exercised: source, build, test, pack, runtime, visual, or deployment.
- Update this file, `.bluent/HANDOFF.md`, the tracking issue, and PR when active project status materially changes.
- Do not merge, publish packages, tag/release, or close #406 unless separately instructed.

## Historical Project Record

The prior detailed relaunch/Sprint 0–4 project record is preserved verbatim in [`PROJECT-HISTORY-2026-08-29.md`](PROJECT-HISTORY-2026-08-29.md). Use it for historical decisions and completed sprint evidence; use this file for current project state.
## Isolated Bluent v3 design track (not merged into stable v2.x)

As of 2026-10-10, Issue [#419](https://github.com/vrassouli/Bluent/issues/419) is **In progress** in GitHub Project #5, after its explicit `Backlog → Ready → In progress` transitions. Dedicated branch: `v3/issue-419-penpot-library`, **base `bluent-v3` only**. The maintainer created a separate Penpot `Bluent v3 Design System` file; twenty-seven native editable design pages (including foundation, brand, RTL, source reference and Button API anatomy), **134 verified upstream Fluent reference instances**, **four original local reusable draft components**, plus **five core native variant families / 65 unique variants and 65 linked local preview instances**, plus **two separate test-fixture families / 16 linked comparison and Persian RTL variants**, draft Light/Dark themes, **seven draft token sets / 49 entries**, and a local reusable primary Button prototype now exist. An actual linked imported Fluent 2 Button reference instance was verified and visually inspected, while the original community file remained unchanged. See [Penpot workspace contract](../docs/v3/design/BLUENT-V3-PENPOT.md), [extended foundations](../docs/v3/design/FOUNDATION-EXTENSIONS.md), [form/grid component references](../docs/v3/design/COMPONENT-REFERENCE-MATRICES.md), [local component drafts](../docs/v3/design/LOCAL-COMPONENT-DRAFTS.md), [native variant families](../docs/v3/design/NATIVE-CONTROL-VARIANTS.md), [native Button states/size/API design](../docs/v3/design/NATIVE-BUTTON-VARIANTS.md), [alignment audit + live Penpot gate](../docs/v3/design/ALIGNMENT-QUALITY-AUDIT.md), [actual imported/native Button comparison](../docs/v3/design/BUTTON-PARITY-REVIEW.md), [controlled copy/icon fidelity and Persian RTL](../docs/v3/design/BUTTON-CONTROLLED-FIDELITY-AND-RTL.md), [verified import-fidelity risk assessment](../docs/v3/design/PENPOT-IMPORT-FIDELITY.md), [source-to-Razor/CSS handoff contract](../docs/v3/design/DESIGN-TO-RAZOR-HANDOFF.md), [migration impact ledger](../docs/v3/design/MIGRATION-IMPACT-LEDGER.md), [native resize constraints lab](../docs/v3/design/BUTTON-RESIZE-REVIEW.md), [Button v2 API baseline checker](../scripts/quality/check_v3_button_api_baseline.py), [source-backed FC1–FC6 design gates](../docs/v3/design/FORM-CONTROL-DESIGN-GATES.md) and [machine-readable IDs](../docs/v3/design/penpot-workspace.manifest.json).

This draft does **not** approve the #417 styling ADR, implement the #418 CSS/token migration or satisfy full Fluent UI/design parity. No public v2/v3 component code, stable assets, `Dev`, published NuGet or deployment is modified. Complete library coverage, visual/interaction parity, accessibility, font/icon checks and design review remain before #419 reaches Review/Done.
## Latest v3 Button execution checkpoint — 2026-10-26

Issue [#428](https://github.com/vrassouli/Bluent/issues/428) is now In progress on the isolated `v3/issue-428-button-p0` task branch, based on `bluent-v3`. The first non-visual slice implements truthful native Button toggle semantics: when `Toggled` has a value, component-owned `aria-pressed` reflects that value and overrides contradictory caller attributes; when `Toggled` is null, caller state passes through; anchors receive no generated toggle state. No CSS, semantic color, focus token, public parameter, or stable v2 asset changed.

Local evidence: Release renderer tests **29/29**, Release demo build **0 warnings / 0 errors**, full Solution Release build and tests completed, and real live WebAssembly Chrome **100/100** / Edge **100/100** checks including actual Space/Enter activation and computed accessibility-tree pressed state. The full Solution still reports two pre-existing NU1903 high-severity advisories for `Microsoft.AspNetCore.Components.WebAssembly.Server` 10.0.7 in the SSR demo; the separate [#425 / PR #549](https://github.com/vrassouli/Bluent/pull/549) owns that dependency update. Evidence and boundaries: [Button toggle semantic slice](../docs/v3/quality/BUTTON-TOGGLE-ARIA-SLICE.md). This is only the first implementation slice, not full Button/Fluent parity. Published Production browser matrix now passes Chrome and Edge on both InteractiveServer and InteractiveWebAssembly: 19/19 each run, 76/76 total. The public Buttons demo now exercises all six appearance toggle values with independent two-way bindings and visible bound-state feedback, validated by a clean Release build. It checks the active renderer, HTTP 101 SignalR handshake only for Server, computed accessibility-tree pressed state, component-owned aria-pressed precedence, ordinary-button caller state preservation, link omission of generated toggle state, disabled toggle state, and exactly-once ToggledChanged/OnClick callbacks for pointer click, Space and Enter. Human design review, native Windows Contrast Themes and named screen-reader acceptance remain outstanding. The expanded live WebAssembly Button demo probe now passes 105/105 in Chrome and 105/105 in Edge, covering the six toggle bindings, accessible names, Compact/Vertical/Rotated, all four Start/End × Top/Bottom badge positions, Tooltip string and RenderFragment hover/focus/hide with placement/appearance/arrow, dropdown caret and all twelve Top/Bottom/Left/Right Start/End open-select-close interactions with edge alignment and constrained-space collision-flip verification, outside-click dismissal after the panel transition, popup aria-expanded/controls with a stable hidden surface; menu type/role and arrow-key navigation remain an explicit gap, dropdown triggers with and without a caret, selection/Escape dismissal with focus restored to the trigger, listener cleanup, native disabled-Href rendering, Tab skip, and zero-callback real/synthetic click regression checks, and OnClick feedback, root Class/Style/data-* forwarding, a 390px responsive viewport, and the existing focus/keyboard/ARIA checks. Do not mark #428 Review/Done or merge until its full Definition of Done is accepted. Keep all v3 work isolated from stable `Dev` and published NuGet.
## Latest v3 Button execution checkpoint — 2026-10-27

Issue [#428](https://github.com/vrassouli/Bluent/issues/428) continues on the isolated `v3/issue-428-button-p0` branch, based on `bluent-v3`; exact local HEAD at the start of this checkpoint was `ef82926a5bbd0e1ed197052a3c1582c63543d927`. No production component source files were changed during this checkpoint; the project/skill handoff was refreshed separately after validation.

Fresh exact-worktree validation on 2026-10-27: `dotnet build Bluent.sln --configuration Release --no-restore --nologo` succeeded with **0 warnings / 0 errors**; `dotnet test Bluent.sln --configuration Release --no-build --nologo` passed **29/29**; `node --check` passed for both `scripts/quality/probe_v3_button_focus_runtime.mjs` and `scripts/quality/probe_v3_button_toggle_interactive_server.mjs`; `git diff --check` passed. The isolated published Production runtime matrix was rebuilt and rerun for Chrome and Edge against both InteractiveServer and InteractiveWebAssembly: **76/76 assertions passed** (19/19 per browser/render-mode pair), including actual trusted pointer/Space/Enter activation, computed accessibility-tree pressed state, exact-once callback counts, the real InteractiveServer WebSocket 101 handshake and no such handshake for WebAssembly. Temporary published output and browser profiles were outside the repository and cleaned by the probe.

The first live WASM Button demo probe attempts on 2026-10-27 used the local Release/default launch-profile host, which served the GitHub Pages `/Bluent/` base path and timed out. This was a host configuration mismatch, not a product regression. It was resolved by launching the already-built Debug demo with `dotnet run --project src/Bluent.UI.Demo/Bluent.UI.Demo.csproj --configuration Debug --no-build --no-launch-profile` and `ASPNETCORE_URLS=http://127.0.0.1:5080`, which serves the root base path `/`. The initial `scripts/quality/probe_v3_button_focus_runtime.mjs` baseline, before the subsequent accessible-name fix, passed **100/100 in Chrome and 100/100 in Edge** on `http://127.0.0.1:5080/components/buttons` on 2026-10-27. At that initial checkpoint no production source, CSS, or test-probe code was changed. After the accessible-name fix, the expanded probe was rerun at 105/105 in both browsers (see the later checkpoint below).

At the end of the 2026-10-27 checkpoint, no production focus CSS/token had been added; #418 candidate focus aliases remained unapproved; native Windows Contrast Themes and named screen-reader acceptance remained untested. At that checkpoint, shared MenuList/MenuItem still lacked menu/menuitem roles and complete arrow-key navigation. The dedicated 2026-10-28 menu keyboard slice below now addresses that specific gap; the visual/token and native accessibility acceptance boundaries remain open. The Button PR remains Draft. After that checkpoint, commit [`a7886b2d`](https://github.com/vrassouli/Bluent/commit/a7886b2d509f8ad118b69f61707e4e022ea236bc) applied and pushed the Button icon accessible-name fix plus the documentation/contract changes. All four exact-head checks passed: [Button Focus Design Contract](https://github.com/vrassouli/Bluent/actions/runs/40503849125), [Documentation Contract](https://github.com/vrassouli/Bluent/actions/runs/40503849136), and [Public Component Census](https://github.com/vrassouli/Bluent/actions/runs/40503849172) (Source/family snapshot and compiled CLR export baseline). The follow-up evidence wording update is docs-only; product code has not changed since the green exact-head run. Reviewer acceptance and full Button design/API parity remain required before Review/Done. Stable `Dev`, v2 assets, NuGet publication and deployment remain untouched.

A separate visual-design check re-exported and inspected the actual source-owned Penpot board `f4136a9a-101d-8004-8008-ca2956fe05f9` on page 38 (`535db143-a732-807e-8008-c64d2fb91b9a`): **APPROVED DESIGN · Host-aware branded Focus**, 85 editable shapes, 2040×1070, ten Light/Dark × Neutral/Brand/BrandHover/Danger/Inverted specimens. The approved design preserves the brand ring on neutral hosts, uses inverse contrast on Brand/BrandHover/Danger, and maps Inverted by theme; TextField remains underline-only. The existing source-backed native audit history is 78/78 on 2026-10-14; this session exported/inspected the current board image but could not rerun the live Penpot code audit because the connected plugin tab reported suspended. This visual approval does not approve #418 candidate token names/aliases, production CSS, native Windows Contrast Themes or screen-reader acceptance. See [approved host-context review](../docs/v3/design/BUTTON-FOCUS-HOST-CONTEXT-NATIVE-REVIEW.md).

## Button API documentation drift guard — 2026-10-27

Added a focused extension to `scripts/quality/check_v3_docs_contract.py` that derives declared `[Parameter]` properties from `Button.razor.cs`, `BluentUiComponentBase.cs`, and `BluentComponentBase.cs`, then reconciles them with the canonical `docs/components/button.md` Parameters table (including inherited Tooltip properties and unmatched attributes). The current table covers all **28 declared parameters**. Negative tests verify that removing/renaming a direct Button property or an inherited Tooltip property is caught. The v3 documentation workflow now triggers when the Button docs, markup, code-behind, or the relevant base classes change; its own contract test asserts those paths stay wired.

Validation: docs contract passes with **0 findings**, docs contract tests **9/9**, Button v2 API presence baseline has **0 errors**, Focus handoff tests **7/7**, local Markdown links pass across **157 files**, consumer-skill mapping passes (**58 UI families / 67 routes**), and `git diff --check` passes. The current Debug WebAssembly demo was rebuilt and launched on 2026-10-27; the real-Chromium CDP Button probe passes **Chrome 105/105 and Edge 105/105**, including real Space/Enter, toggle/accessibility-tree pressed state, stable name before/after Regular-to-Filled, explicit icon-only labels, the split-menu accessible name, dropdown Escape/focus restoration, disabled links, and 390px wrapping. The temporary demo host and browser profiles were cleaned. The full Release solution build passed with **0 warnings / 0 errors** and tests passed **29/29** after the product change. The host has neither Ruby, PyYAML, `actionlint`, nor a Node YAML package, so a local YAML parser check could not be run; the modified workflow uses the existing structure and added only path-filter entries. Before the accessible-name fix was added, these documentation-only changes were local/uncommitted on `v3/issue-428-button-p0`; the source fix and CI closure are recorded in the following checkpoint. No product CSS/token changes were made.

## Button accessible-name stability fix — 2026-10-27

Fixed the reproduced private-use icon-font glyph leaking into Button names. Button-owned Regular/Filled icons and dropdown indicators now use `aria-hidden="true"`; the secondary split-button trigger has the contextual label `Open menu`; caller-provided labels on icon-only Buttons remain untouched. This scope is intentionally local to Button; standalone Icon semantics remain under #429.

Validation on the freshly rebuilt Debug WASM demo: **Chrome 105/105 and Edge 105/105**, including clean/unchanged AX names before and after Regular-to-Filled toggle, preserved caller label, hidden decorative icon children, and split-menu label. `ButtonToggleSemanticsTests` is **29/29**; the full Release build completed with **0 warnings / 0 errors** and the full test run passed **29/29**. Docs contract and its negative controls, Button API baseline, Focus handoff contracts, markdown-link and consumer-skill checks pass. Work remains on `v3/issue-428-button-p0`; no CSS/token, standalone Icon, stable v2 asset or deployment changes. Human screen-reader / native Windows contrast acceptance remain open; #428 is not marked Done.


## Button Tooltip placement coverage - 2026-10-27

Continued Issue [#428](https://github.com/vrassouli/Bluent/issues/428) on `v3/issue-428-button-p0` / Draft PR [#554](https://github.com/vrassouli/Bluent/pull/554). Added an interactive Button **Tooltip placement matrix** generated from the actual public `Placement` enum (all 12 values). Expanded `scripts/quality/probe_v3_button_focus_runtime.mjs` to assert matrix completeness, native Button trigger IDs, placement-class fidelity, arrow presence, and hide-on-pointer-exit for every value. Updated canonical Button docs, component Skill evidence, migration ledger (M16 for accessible-name stability), and Unreleased notes. No public API, runtime library logic, CSS/token, stable v2 asset or deployment changes were made in this checkpoint.

Validation actually run: Debug demo build succeeded with **0 warnings / 0 errors**; Node syntax check passed; real live WASM browser probe passed **Chrome 142/142** and **Edge 142/142** with zero failures (including all twelve Tooltip placement cases). Validation completed: full Release solution build passed with **0 warnings / 0 errors**, solution tests **29/29**, docs-contract unit tests **13/13**, docs contract **0 findings**, local links **157 Markdown files**, consumer-skill mapping **58 families / 67 routes**, Button v2 API presence baseline **0 errors**, Node syntax check and `git diff --check` passed. The live WASM probe passes **Chrome 142/142** and **Edge 142/142**. This proves Tooltip visual lifecycle/placement, not screen-reader announcement: the shared Tooltip surface lacks an explicit `role="tooltip"` and trigger `aria-describedby` relation in current source; track that cross-component accessibility contract in Tooltip issue #456. Push and exact-head CI remain pending in this checkpoint. Design review, approved #418 token/visual integration, native Windows Contrast Themes and named screen-reader acceptance remain open. Do not mark #428 Review/Done or merge PR #554 until its full Definition of Done is accepted.


## Button Appearance x Size x Shape coverage - 2026-10-27

Continued [#428](https://github.com/vrassouli/Bluent/issues/428) on `v3/issue-428-button-p0` and [Draft PR #554](https://github.com/vrassouli/Bluent/pull/554). The live Button showcase now enumerates all current public `ButtonAppearance` (6), `ButtonSize` (3), and `ButtonShape` (3) values for the full **54-combination** matrix, without adding public API or changing the library runtime/CSS/tokens. Each control has a stable `data-demo-button-variant` key. The CDP probe verifies the exact 54 unique combinations, native `button` rendering, text, each class mapping, and responsive wrapping for all 18 appearance/size rows. The docs contract has a regression test for matrix enumeration, and the documentation workflow now triggers when its demo/probe inputs change.

Actual validation: Debug demo build **0 warnings / 0 errors**; Chrome live WASM probe **198/198**; Edge live WASM probe **198/198**; 54 individual variant-class assertions passed per browser; 390px viewport page width remained 390px with no overflow, and all 18 matrix rows wrapped without row overflow. Node syntax check, docs contract test suite **11/11**, and `git diff --check` passed at this checkpoint. Full Release solution build completed with **0 warnings / 0 errors** and the solution test suite passed **29/29** after this checkpoint’s source/docs updates. Docs contract **0 findings**, docs-contract unit tests **11/11**, Button API baseline **0 errors**, focus handoff tests **7/7**, Markdown links **157 files**, consumer-skill map **58 families / 67 routes**, UTF-8 validation, Node syntax check, and `git diff --check` all pass. Exact-head CI is to be checked after pushing the current commit. Full design token approval (#418), full visual parity, native Windows Contrast Themes and named screen-reader acceptance remain open; keep #428 In progress and PR #554 Draft.


## Button theme and RTL runtime coverage - 2026-10-27

Continued #428 on `v3/issue-428-button-p0` / Draft PR #554. Extended `scripts/quality/probe_v3_button_focus_runtime.mjs` to check computed CSS for all 54 appearance/size/shape variants under both `data-bui-theme=light` and `data-bui-theme=dark`, verify that the Default Button foreground/background genuinely changes between theme token sets, and compare an actual icon+text Button's geometry under LTR and RTL. At 390px, the full 54-button matrix also remains responsive in Dark+RTL. Theme checks wait 350ms after toggling because the shipped Button styles animate color/background/border; reading before the transition settled caused a false negative even though the computed dark token was already `#292929`.

Live Debug WASM results: **Chrome 203/203; Edge 203/203**, zero failed assertions. The two theme snapshots confirm the Default-Medium-Rounded Button moves from `rgb(255, 255, 255)` / `rgb(36, 36, 36)` in Light to `rgb(41, 41, 41)` / `rgb(255, 255, 255)` in Dark (background / foreground). The real icon+text Button puts its icon before the text in LTR and after the text in RTL while preserving accessible name `Default`. Dark+RTL at 390px keeps root/client/document width at 390px, all 18 rows wrapped, and zero overflowing rows. This is real Chromium browser evidence, not native OS contrast or screen-reader acceptance.

The implementation surface is limited to the Button demo selector, browser probe and docs-contract test; accompanying file changes update the canonical API/quality documentation, migration ledger, changelog, Skill and project evidence. Debug demo build passed **0 warnings / 0 errors**; full Release solution build passed with **0 warnings / 0 errors**, and solution tests passed **29/29**. Docs contract **0 findings**, docs-contract tests **12/12**, Button API baseline **0 errors**, focus handoff tests **7/7**, Markdown links **157 files**, consumer-skill mapping **58 families / 67 routes**, Node syntax, UTF-8 validation and `git diff --check` all passed. Exact-head CI will be checked after push. Keep #428 In progress and PR #554 Draft pending remaining design/API/AT gates.


## Explicit Button ToggledChanged callback coverage - 2026-10-27

Continued #428 on the isolated `v3/issue-428-button-p0` branch. The Buttons showcase now includes a direct `Toggled` + `ToggledChanged` scenario (without `@bind-Toggled`), with live state and callback-count feedback. The CDP probe verifies the native button starts `aria-pressed=false` with zero calls, one trusted pointer click produces `On` and exactly one callback, then a native Space activation returns to `Off` with exactly two callbacks total; the accessible name remains `Explicit callback toggle` across both states. This complements the existing six-way `@bind-Toggled` appearance matrix rather than replacing it.

Live WebAssembly checks on the Debug demo: **Chrome 206/206; Edge 206/206**, zero failed assertions. The new direct callback starts correctly, pointer invokes it once and Space invokes it once more; `aria-pressed`, CSS selected state and visible state/count stay synchronized. Debug demo build: **0 warnings / 0 errors**; docs-contract test suite is rerun after separating this regression from the appearance/shape test. No library runtime code, public API, production CSS/tokens, stable v2 assets, release or deployment changed. Keep #428 In progress and PR #554 Draft until full design/API parity, approved #418 token work and native OS/screen-reader acceptance are complete.


## Button Badge LTR/RTL geometry coverage - 2026-10-27

Continued #428 on `v3/issue-428-button-p0`. Expanded the real browser probe to check Badge placement geometrically, not just by the generated `start`/`end` and `top`/`bottom` classes. For each of the four existing Badge specimens, the probe compares actual `getBoundingClientRect()` coordinates for the Badge wrapper against the owning native Button and verifies physical-edge alignment at 1.5px tolerance in both LTR and RTL. Chrome and Edge confirm logical Start is physical left in LTR and right in RTL, logical End is the opposite, and Top/Bottom remain vertically attached to their corresponding button edges. The probe explicitly restores LTR before subsequent tooltip/dropdown tests. No Button/Badge library source or production CSS changed.

Live WASM results including the complete Button suite: **Chrome 208/208; Edge 208/208**, zero failures. The first attempt caught a bug in the newly written test harness (using an unbound `direction` variable and fragile class-string parsing); those diagnostics were fixed and the test now uses `classList` and explicit direction literals. Demo build is **0 warnings / 0 errors**, docs-contract tests are **13/13**, Node syntax and `git diff --check` pass. Full Release/link/API/focus/consumer and exact-head CI checks will be rerun after docs update and push. Keep #428 In progress and PR #554 Draft; this is geometry evidence, not approval of the complete Button RTL/Fluent design.


## Persian Button writing direction - 2026-10-27

The #419 Penpot direction/typography fixture specifies that the Persian label `ذخیره تغییرات` keeps its own RTL writing direction in both LTR and RTL Button layouts while the icon mirrors sides. A focused renderer regression reproduced the gap: Button's `.text` wrapper did not have a content-driven direction attribute. The v3 Button now renders that inner text wrapper with `dir="auto"` (no API addition); surrounding Button direction remains free to drive its flex/icon ordering. `Buttons.razor` has paired runnable Persian specimens in explicit LTR and RTL containers. The real browser probe checks each wrapper's computed RTL direction, the exact Persian accessible name via the Chromium accessibility tree, icon-before-text in LTR, icon-after-text in RTL, and that the samples remain inside their rows at 390px.

The source renderer test passed after adding the attribute; Debug demo build is **0 warnings / 0 errors**. Live WASM probe passes **Chrome 211/211 and Edge 211/211**, zero failures, including Persian text/direction/name and the Badge geometry, theme, variant and callback matrices. This implements the direction part of the existing source-owned Penpot design; it does not approve the candidate font stack, finish Persian typography/visual comparisons, or establish native screen-reader/OS high-contrast acceptance. Full local validation after this change: Release solution build **0 warnings / 0 errors**, product tests **30/30**, docs contract **0 findings**, docs-contract unit tests **14/14**, Button API baseline **0 errors**, focus handoff tests **7/7**, Markdown links **157 files**, consumer-skill coverage **58 families / 67 routes**, Node syntax, UTF-8 validation and `git diff --check` all pass. Live browser probe: **211/211 in Chrome and 211/211 in Edge**.


## Published InteractiveServer + WebAssembly Persian Button verification - 2026-10-27

Extended `src/Bluent.UI.Demo.Interactive.Client/Shared/CompatibilityProbe.razor` with paired `ذخیره تغییرات` Button specimens under explicit LTR and RTL layout rows, and expanded `scripts/quality/probe_v3_button_toggle_interactive_server.mjs` to inspect computed text direction, actual icon/text geometry and the native accessibility-tree name in the **published Production ASP.NET Core host**. The same `dir="auto"` behavior is now exercised in both InteractiveServer (verified by a real SignalR WebSocket HTTP 101 handshake) and InteractiveWebAssembly, with both Chrome and Edge. Results on the fresh full matrix: **88/88 assertions passed, 0 failed** (21 checks for each of Chrome/Edge × Server/WebAssembly). Each renderer keeps the Persian text RTL in both container directions, preserves the exact Persian AX name, places the icon left of the text in LTR and right in RTL, and reports no row overflow. The production test uses a temporary local publish, not a production deployment.

The first matrix run saw one intermittent Chrome/Server click timeout; a standalone Chrome rerun passed 42/42, then the complete Chrome+Edge matrix passed 88/88 from a newly published host. This indicates the timeout was not reproducible in the full rerun; the final recorded result is the fresh full-matrix pass. The docs contract now guards the fixture/probe and CI path filters include both inputs. Native Windows Contrast Themes, named screen-reader acceptance, approved font selection and complete Button visual parity remain open. PR #554 stays Draft and Issue #428 stays In progress.


## Button-managed Dropdown lifecycle cross-render verification - 2026-10-27

Continued Issue [#428](https://github.com/vrassouli/Bluent/issues/428) on `v3/issue-428-button-p0` / Draft PR [#554](https://github.com/vrassouli/Bluent/pull/554). Added a stable Button-managed dropdown fixture to `CompatibilityProbe.razor` using existing public `Button`, `Dropdown`, `MenuList` and `MenuItem` composition. The fixture tracks a selected Copy action visibly without introducing library API or product styling changes. Extended the published-host browser matrix to verify initial collapsed state, stable `aria-controls`, native trigger/caret, open-surface visibility and synchronized `aria-expanded`, focusable Copy command, Escape dismissal with focus restored to the trigger, reopening, and exactly-once Copy selection followed by popup closure. The probe deliberately does not assert `aria-haspopup="menu"`; shared menu-role/keyboard semantics remain a separate contract gap.

Validation on 2026-10-27: full Release solution build succeeded with **0 warnings / 0 errors**. A fresh temporary Production publish passed **112/112 browser assertions, 0 failures**, across Chrome/Edge × InteractiveServer/InteractiveWebAssembly (28 assertions per route/browser pair). This is local publish/runtime evidence, not a deployment. The final local gate then passed Node syntax checking, the v3 docs contract (**0 findings**), docs-contract unit tests (**16/16**), solution tests (**30/30**), Markdown link checks (**157 files**), consumer-skill coverage (**58 main families / 67 routes**), UTF-8 validation for all six changed files, and `git diff --check`. Native Windows Contrast Themes, named screen-reader acceptance, final approved #418 token mapping, and full visual/Fluent parity remain open. Keep Project #5 status In progress, PR #554 Draft, and do not merge or close #428.


## Button-managed menu keyboard and popover lifecycle - 2026-10-28

Continued Issue [#428](https://github.com/vrassouli/Bluent/issues/428) on the isolated branch v3/issue-428-button-p0 / Draft PR [#554](https://github.com/vrassouli/Bluent/pull/554). Added a source-linked keyboard/ARIA contract for the existing Button → Popover → MenuList/MenuItem composition. MenuList exposes role="menu" and an accessible name; MenuItem exposes role="menuitem", roving-focus tabindex="-1", disabled state, and nested-menu relationship. Keyboard behavior covers ArrowDown/ArrowUp wrapping, Home/End, disabled-item skipping, type-ahead, leaf Enter/Space activation, Escape focus restoration, Tab dismissal without a focus trap, and direction-aware submenu navigation.

Hardened the async Popover boundary without changing the public IPopoverService API: internal awaited show/close events now keep the JS surface lifecycle in the same awaited Blazor callback path; PopoverInterop shares its in-flight JS instance creation during first render; managed Button clicks await the internal show path; leaf menu-item clicks await closure before the consumer callback; JS keyboard activation performs a single click and deterministic dismissal. The published browser probe now waits for the initial persistent surface before asserting the initial ARIA contract rather than racing first-render DOM creation.

Fresh temporary Production-host matrix on 2026-10-28: **184/184 assertions passed, 0 failed** across Chrome/Edge × InteractiveServer/InteractiveWebAssembly (46 per combination). InteractiveServer asserted a real SignalR WebSocket HTTP 101 handshake; the matrix exercised collapsed/open/closed ARIA state, focus and roving menu navigation, keyboard activation, nested submenu, and the existing Button toggle contract. This was local publish/runtime evidence, not a deployment. Validation: Release solution build **0 warnings / 0 errors**; product tests **30/30**; docs-contract unit tests **17/17**; v3 docs contract **0 findings**; Markdown links **158 files**; consumer Skill **58 main families / 67 canonical routes**; Node syntax and git diff --check pass.

This is one validated implementation slice, not full #428 acceptance. Approved #418 token mapping, final Button Fluent/visual parity against source-owned Penpot, native Windows Contrast Themes, named screen-reader acceptance and maintainer review remain open. Keep Issue #428 In progress and PR #554 Draft; do not merge or close the issue.

## Button keyboard dismissal focus destination — 2026-10-30

Continued Issue [#428](https://github.com/vrassouli/Bluent/issues/428) on `v3/issue-428-button-p0` / Draft PR [#554](https://github.com/vrassouli/Bluent/pull/554). The published Production browser probe now exercises both `Tab` and `Shift+Tab` dismissal from the Button-managed menu and requires the resulting active element to be focused and to be, or belong to, a genuine keyboard-focusable control outside the menu. This strengthens the reverse-Tab case after the earlier run showed that checking only for `document.body`/`documentElement` was too permissive when Chromium reported an SVG active element. The new check is applied to both forward and reverse Tab; no component runtime/CSS/API behavior was changed.

The complete temporary Production-host matrix passed **208/208 assertions, 0 failures** across Chrome/Edge × InteractiveServer/InteractiveWebAssembly (52 per route), including the RTL submenu key matrix and toggle accessibility-tree checks. This is local published-host evidence, not a deployment. Validation: docs-contract tests **22/22**, full Quality suite **67/67**, docs contract **0 findings**, Button API metadata baseline **0 errors**, Node syntax and `git diff --check` passed. Native Windows Contrast Themes, named screen-reader acceptance, approved #418 token mapping, final Fluent visual parity and maintainer review remain open. Keep #428 In progress and PR #554 Draft; do not merge or close the issue.

## Source-owned Penpot evidence persisted — 2026-10-30

The #428 Evidence boundary note is now **actually persisted and verified in the editable source-owned Penpot file**, superseding the earlier stale-export checkpoint. File `Bluent v3 Design System` (`b64f6665-c9ab-80b5-8008-c4ac99d9d000`), page `46 · Button dropdown menu keyboard contract · #428` (`ebe6a73c-d7b0-804d-8008-daec5fe2edb9`), board `#428 · Menu semantics and focus contract` (`ebe6a73c-d7b0-804d-8008-daec60488d87`). The new `Evidence boundary` text is shape `fce13529-02e2-80e4-8008-de51ad66dab5`; file revision readback is `488`. A fresh Penpot PNG export of the board visibly shows commit `f300d8c7`, **208/208** published-host assertions across Chrome/Edge × InteractiveServer/InteractiveWebAssembly, verified Tab/Shift+Tab focus destination, and the still-open native Contrast Themes, screen-reader, #418 token and Fluent visual-parity gates. The keyboard-matrix `Tab / Shift+Tab` expectation was also revised to state that focus moves to the next/previous keyboard-focusable control outside the popup (shape `fce13529-02e2-80e4-8008-de5217c131ce`). The temporary write-path test label was removed and is absent from the final export. The note explicitly says this is test evidence, not final visual design approval.

Latest code branch remains `v3/issue-428-button-p0` at `f300d8c7987e0796b791094937faad5d9fb6c620`; exact-head CI is **5/5 green**. Keep #428 In progress and PR #554 Draft until the full original Definition of Done and maintainer acceptance are met.

## Fresh live Button showcase matrix rerun — 2026-10-30

Revalidated the expanded existing `scripts/quality/probe_v3_button_focus_runtime.mjs` against the live Debug **Interactive WebAssembly** demo on `http://127.0.0.1:5080/components/buttons` using actual Chromium DevTools Protocol sessions:

- Chrome: **211/211 passed, 0 failed**.
- Edge: **211/211 passed, 0 failed**.
- The demo route returned HTTP 200. The probe used its own disposable browser profiles and cleaned them after each run; the local Debug host was stopped after the checks and port 5080 was confirmed to have no remaining listener.
- The rerun covers the real Split Button two-target keyboard/focus sequence, disabled-item Tab skipping, trusted pointer/Space/Enter toggle and OnClick activation, `aria-pressed` computed accessibility-tree state, accessible names, all twelve TooltipPlacement values, the 54 Appearance × Size × Shape matrix and computed Light/Dark styles, Badge geometry in LTR/RTL, icon/text mirroring, link/disabled-link behavior, Compound examples, and 390px responsive wrapping without horizontal overflow.
- The script injects the #501 focus-ring research CSS only into each disposable browser tab. Its forced-colors case is browser-emulated; it is **not** native Windows Contrast Themes, Narrator/NVDA/JAWS validation, production CSS, or approved #418 token styling.

This is a fresh **Debug Interactive WebAssembly** rerun of the broad Button showcase probe. Keep it distinct from the separate published **Production** cross-render menu matrix (**208/208** across Chrome/Edge × InteractiveServer/InteractiveWebAssembly). Both are useful browser evidence; neither proves full Fluent 2 visual parity or native assistive-technology acceptance. This run changed no product source, CSS, public API, or design tokens. Issue #428 stays In progress and PR #554 stays Draft.
## Latest #428 production Focus Visible implementation — 2026-10-30

Continued the existing Button work on `v3/issue-428-button-p0` / Draft PR [#554](https://github.com/vrassouli/Bluent/pull/554), still targeting `bluent-v3` only. The shipped component stylesheet now implements the approved Penpot keyboard focus ring instead of relying on temporary test-only CSS: 2px outline / 2px offset for ordinary buttons, a -3px inset ring for split-button segments, and the OS `Highlight` system color in `forced-colors`. Host-context color is inherited through `--bui-button-focus-ring-color` where the surface is explicitly known; no Razor API or global token was added. The Button showcase now has Neutral, Brand, BrandHover, Danger and Inverted host examples in Light/Dark.

Actual validation on 2026-10-30: `dotnet build src/Bluent.UI.Demo/Bluent.UI.Demo.csproj --configuration Debug -warnaserror` succeeded with 0 warnings / 0 errors and regenerated the component CSS bundle. The live bundled-CSS WebAssembly probe passed **215/215 in Chrome and 215/215 in Edge** with no injected focus stylesheet. Button API baseline: 0 errors; v3 docs contract: 0 findings; focus handoff tests: 7/7; docs-contract tests: 22/22. The full Solution Release build remains blocked by the two existing high-severity NU1903 advisories on `Microsoft.AspNetCore.Components.WebAssembly.Server` 10.0.7 in the SSR demo, tracked by #425; no warning was suppressed.

This materially closes the product-CSS gap for focus-visible, but it does **not** complete all #428 acceptance: native Windows Contrast Themes, named screen-reader testing, final screenshot/zoom review against Penpot, exact-head CI and maintainer acceptance remain. Keep Issue #428 In progress and PR #554 Draft until those gates are genuinely met. Stable `Dev`, v2.x assets, NuGet, tags and deployments remain untouched. Canonical branch-only summary: [Button v3 implementation record](../docs/v3/components/button.md).
## #428 Button — Review handoff — 2026-10-30

The complete implementation work for the current Button branch is submitted for maintainer review. PR [#554](https://github.com/vrassouli/Bluent/pull/554) is **Ready for review**, target bluent-v3, branch v3/issue-428-button-p0, exact head bec504da9eb2bb97e4ec6765987a2edce8e1b21b. GitHub Project #5 Status for [#428](https://github.com/vrassouli/Bluent/issues/428) is **Review**. This is not Done, accepted, merged or released.

Exact-head GitHub Actions are **6/6 green**: Button runtime/ARIA/menu contract, button-focus-contract, compiled CLR export baseline, source/family snapshot, v3-docs and v3-skills. The published-host browser matrix passed **208/208**: 52 assertions in each Chrome/Edge × InteractiveServer/InteractiveWebAssembly route, including the actual Server SignalR handshake. Local live Debug WASM probe reads the shipped bundled CSS with no injected styles: Chrome **215/215**, Edge **215/215**. Debug and Release WASM Demo builds are 0 warnings / 0 errors; solution tests 31/31; API baseline 0 errors; docs contract 0 findings; focus handoff tests 7/7; docs contract tests 22/22.

Remaining review gates: maintainer visual screenshot/zoom review against the approved Penpot source, native Windows Contrast Themes and named screen-reader testing. Full-solution local Release build with warnings-as-errors still surfaces the existing NU1903 advisories on Microsoft.AspNetCore.Components.WebAssembly.Server 10.0.7 in the SSR demo (#425); these were not suppressed. Stable Dev, v2.x, NuGet publication, tags and deployments remain untouched.
## Button #428 — Fluent compatibility and native Windows review — 2026-10-30

Continued the isolated v3 task branch v3/issue-428-button-p0. Added docs/v3/quality/FLUENT2-BUTTON-COMPATIBILITY.md, a source-backed crosswalk of all 30 public/inherited Button members against the pinned @fluentui/web-components 3.1.3 family. The current contract has 12 supported or related-component mappings (including Boolean Toggled semantics) and 18 intentional Bluent extensions. It explicitly records the separate Fluent Button/ToggleButton/CompoundButton/MenuButton/AnchorButton models, the absence of mixed toggle state, disabled-link behavior, brand-token color differences and Penpot font-catalogue limitation. The Button demo header now links its fuller API and states the Bluent extension boundary.

Fresh live Debug WebAssembly run on 2026-10-30: **Chrome 215/215**, 0 failures, against shipped CSS bundle with no injected styles. Existing branch evidence remains **Edge 215/215** and published Production **208/208** across Chrome/Edge × InteractiveServer/InteractiveWebAssembly. Native Windows Contrast Themes were actually tested with the Desert theme: Windows forced-colors was observed in the live browser, the keyboard-focused Button retained its 2px outline, and the system setting was restored to None; forced-colors returned to false. A Narrator session and native UI Automation tree were inspected (154 named page buttons; toggle false → true → false), but spoken output was not recorded/listened to, so screen-reader speech acceptance remains open.

The Penpot source contains an equal-content Fluent comparison fixture (page 24) and a separate approved focus-visible board (page 38). The full Button appearance/state and zoom/viewport visual parity still needs maintainer sign-off. The local Button implementation is Fluent-aligned with documented Bluent extensions, not an exact color/pixel clone. Current brand colors are owned by #418 and were not silently changed.

Issue #428 remains **Review**, PR #554 remains **Ready for review**, and its base remains bluent-v3. Do not mark Done or merge without maintainer acceptance. Stable Dev, 2.x, NuGet, tags and deployments remain untouched.
## Button #428 — final Production verification — 2026-10-30

Fresh published Production test matrix completed successfully: **208/208** (0 failures) across Chrome and Edge × InteractiveServer and InteractiveWebAssembly, 52 assertions per combination. The two InteractiveServer runs completed real SignalR WebSocket HTTP 101 handshakes. The temporary published host was removed when the probe exited. Its publish step surfaced the two existing NU1903 advisories for WebAssembly.Server 10.0.7 (#425); no suppression or dependency change was made. Issue #428 and PR #554 remain in Review / Ready for review pending maintainer sign-off; no merge or release.
## Button #428 — maintainer acceptance and closure — 2026-10-30

The maintainer explicitly decided that no additional human visual-design or spoken screen-reader sign-off is required to close this component issue. Engineering evidence and green exact-head CI are the acceptance basis; any concern later observed by a human is to be filed and handled as a follow-up defect. This decision does not change test reporting: Narrator UI Automation semantics were inspected, but spoken Narrator output was not recorded/listened to.

PR #554 is being merged only into the protected v3 integration branch bluent-v3 (never Dev/main/stable 2.x). After the squash merge, close #428 and set its real GitHub Project #5 Status to Done; update Epic #416 coverage. The Button work remains v3 integration content, not a NuGet publish or deployment.

- 2026-10-16 #420 final real browser child removal: Chrome/Edge x
  Server/WASM passed 33/33 each, total 132/132, zero failures.
  Prior Edge WASM test failed because --no-build served stale Debug
  Razor without Remove button; actual CDP DOM exposed it, fixed
  harness to always build latest Debug. Compiled DLL fake JS 127
  assertions, source Python 22+13. Owned-profile cleanup remaining
  zero. Penpot page40 draft not yet approved; native Windows/AT
  evidence pending. PR #550 Draft; issue In progress.

- 2026-10-16 #420 promoted Popover browser accessibility
  evidence beyond DOM-only: correct editable Penpot page40
  board has 54th DRAFT research note; Chromium CDP AX tree
  now checked before open, while expanded, and after Escape.
  Actual accessible button role/name/focusable, true related
  visible surface idrefList, and restored focused/closed
  state verified in real Chrome/Server 36/36 (3 new AX checks).
  2 additional Python source guards. Native Windows UIA/
  Narrator/NVDA and approved Penpot parity remain OPEN.

- 2026-10-16 #420 Calendar private async event debt:
  Penpot page40 board revision402/55 editable DRAFT shapes.
  Month/year selection handlers now Task instead of async void,
  two unused ChangeEventArgs async void handlers removed.
  No public API/CSS change; compiled interop + Calendar tests
  total 139 real assertions, proving awaiting and exception
  propagation with delayed callbacks for both modes. Actual
  Blazor QA-only CalendarAsyncProbe and Server wrapper use
  interactive hydration readiness; Chrome Server 46/46 after
  fixing prerender QA premature-click race. UIA, OS AT, design
  review and exact-head CI remain separately pending.

- 2026-10-16 #420 Calendar MonthChanged Task ordering:
  Penpot page40 board revision403 / 56 native editable DRAFT.
  Old ViewDate setter scheduled MonthChanged with detached
  InvokeAsync, unsafe for exceptions and ordering. Setter now
  side-effect-free; date nav 7 actions await ChangeViewDateAsync,
  selection handlers await it; external SelectedDate changes
  notify once via OnParametersSetAsync, consumed before await.
  No same-month double notification, public API unchanged.
  Compiled real DLL 150 assertions, source Python 26/26,
  Chrome/Server 54/54 and Edge/WASM 54/54 runtime tests PASS.
  Exact new SHA CI and migration-timing acceptance pending;
  Penpot visual/native OS AT approval still open.

- 2026-10-16 #420 Penpot design readability defect repaired
  on the REAL editable file/page40 board: overlapping/outside-
  board appended notes organized under section05 as five
  white-backed native editable cards. Penpot revision409,
  shapeCount63, 14/14 true live geometry checks and direct
  PNG export human review passed. No component visual parity
  approval implied. Consumer timing-migration review added
  at docs/v3/architecture/INTERACTION-CONSUMER-MIGRATION-REVIEW.md;
  actual M13-M17 row risks appended to source migration ledger.
  Public parameter APIs unchanged but Calendar callback timing
  and Popover ARIA/lifecycle observable behavior need consumer
  review before v3 release. Exact prior implementation HEAD
  ee798e95 and follow-up docs/design HEAD cca7aac0 both had
  GitHub 9/9 successful checks. Finalized Penpot revision409
  background repair is a separate docs-only follow-up whose
  exact-head CI still requires independent verification.

- 2026-10-16 #420 actual source-owned Penpot board page40 native textBounds follow-up: 63 real editable shapes, 37 text elements, **30 had 1-2px height deficit** despite previous 14/14 placement audit. Enlarged height only (<=3px), re-read **37/37 fitting**, no text beyond board. New repeatable read-only live Penpot audit scripts/quality/penpot_v3_420_textbounds_audit.js. Measurement fix, NOT visual reviewer approval or native AT. #420 In progress; PR #550 Draft; no public API/stable release.

- 2026-10-17 #420 Popover RightEnd fix: public Placement.RightEnd was emitted as right-end but Sass missing dot yielded dead .bui-popover-surfaceright-end selector; corrected authored/compiled/published CSS (Sass 1.93.2), added real public demo, 3 browser interactions and 4 source negative/positive tests (17/17 PASS). Initial Chrome/Server 56/57 test-only display:none computed-transform blind spot corrected with a temporary display override and exact restoration. Real Chrome/published InteractiveServer 57/57 PASS zero failures. Exact new-head four-browser CI pending; no public API change or stable merge, source-owned Penpot #420 board remains DRAFT.

- 2026-10-17 #420 Overlay reduced-motion D5 defect: real .bui-overlay had normal ~250ms fade under browser prefers-reduced-motion:reduce. Task-only Sass override zeros animation duration/delay only under reduced motion; compiled and minified assets synced with Sass 1.93.2. Added optional actual Blazor Overlay fixture and browser checks normal/reduced/restored plus click removal. Source contract with 21 positive/negative cases PASS. First Server browser run prematurely clicked SSR static markup and timed out; harness updated to retry until Blazor event handlers hydrate. New browser/CI evidence pending. No stable Dev/NuGet or public API changes.

- 2026-10-17 final Dev01 local Chrome/Production-published
  InteractiveServer browser probe **61/61 PASS**, failures=0.
  First prematurely checked prerender static content before
  interactivity (1/1 with timeout); retry on real Blazor
  hydration yielded 60/61 with a first-paint normal
  CSS/media baseline inconsistency; explicit Chromium
  no-preference media baseline then proved normal fade,
  Reduced Motion 0s duration/delay, and restored normal
  fade, all with real Overlay OnClick removal: 61/61.
  Other render modes and exact latest GitHub SHA remain
  separately verified, not inferred from this result.

## #420 P0 behavioral defaults (maintainer-approved 2026-10-25; design/implementation gates remain open)

Maintainer decision 2026-10-25 (behavioral defaults only): the P0 behavioral defaults in `docs/v3/architecture/ADR-0002-P0-CONTRACT-OPTIONS.md` are approved as recorded; this does not approve token mappings, exact values, focus restoration, native AT, or the complete design board. Canonical Penpot board `1d92b6fb-c168-8047-8008-d7d1f38c5d2f` remains **REVIEW REQUIRED**. `#420 remains In progress`. This approval is a design/contract decision only; no product source/API/CSS was changed.

## #552 interaction-owner boundary (audit only, 2026-10-25)

The audit-only crosswalk in `FLUENT-PARITY-LABEL-LINK-BADGE-BROWSER-AUDIT.md` records the Label InfoLabel and disabled-Link browser observations for owner decisions #430 and #431. It does not authorize fixing either family inside generic Popover; the consuming component owns its domain-specific roles, accessible names and focus behavior. No v3 public API or component source change is authorized by this audit. Native screen-reader/OS acceptance remains open.

## Quality gates #425 — integration refresh after Button — 2026-10-30

The #425 implementation from PR #549 is merged with current bluent-v3 (including Button #428 merge commit 550efb95) in this task branch. The only merge conflict was the append-only project log; the current integration-branch project log was preserved and this concise quality-gate checkpoint was appended. Runtime source, workflows and QA fixtures merged without textual conflicts.

PR #549 head prior to integration: 96796bebd9648a8f6d2f17f82cfada05dae31520; previous exact-head GitHub checks were green across all four browser/render modes and the Release/package quality contract. This refresh must pass a new exact-head CI before merge. The branch owns:
- path-unfiltered Release build/test, docs and Skills contracts, local package identity/version/SHA checks and SSR smoke (pack validation only; no package publish);
- independent Chrome/Edge x InteractiveServer/WebAssembly runtime matrix;
- accessibility-tree checks for named controls, RTL/LTR, responsive viewports and reduced/forced-colors browser-emulation evidence;
- native site zoom 200%/400% checks with no settled horizontal overflow and retained screenshot/evidence artifacts.

Evidence boundary: browser-emulated forced-colors and computed AX do not certify native Windows Contrast Themes or spoken assistive-technology output. The latter is not silently marked passed. The maintainer's component policy accepts automated evidence as sufficient for component closure; future observations remain follow-up defects. Do not claim full WCAG/AT certification from this CI.

PR #549 continues to target bluent-v3 only. Existing Dev, 2.x, NuGet packages, tags and deployments remain untouched.

## Quality gates #425 — unique contrast target and exact local matrix — 2026-10-30

After refreshing PR #549 against current bluent-v3 (Button #428 included), the new exact-head GitHub run exposed a test-fixture selector defect, not a production theme regression. The contrast probe selected the first anchor with /compatibility/static, which was the Button's own link, rather than the intended NavLink specimen. The contrast threshold was correct and has not been relaxed.

Fixed the QA fixture with a stable data-testid="compatibility-link" and changed the Chromium probe to measure that exact element. Added fail-closed source checks and two positive/negative regression tests so neither the fixture ID nor the precise selector can silently drift.

Fresh local real-browser matrix against the merged code and actual published Production host:
- Chrome / InteractiveServer: **72/72 PASS**, errors=[], owned browser cleanup remaining=0.
- Chrome / WebAssembly: **72/72 PASS**, errors=[], owned browser cleanup remaining=0.
- Edge / InteractiveServer: **72/72 PASS**, errors=[], owned browser cleanup remaining=0.
- Edge / WebAssembly: **72/72 PASS**, errors=[], owned browser cleanup remaining=0.
- Native site zoom checks in each mode: **200% 13/13** and **400% 13/13**, settled horizontal overflow 0; all screenshot/JSON artifacts retained locally.

Final local validation after this fix: full Bluent.sln Release -warnaserror build **0 warnings / 0 errors**; Solution tests **31/31**; quality source gate PASS; Python fail-closed QA contract tests **48/48**; Node syntax and git diff --check PASS. This is local evidence only until GitHub exact-head Actions finish on the pushed commit.

No Bluent runtime API, library theme tokens, production component CSS, stable Dev/v2.x assets, NuGet package, tag or deployment changed. PR #549 continues to target bluent-v3 only. Keep #425 in Review pending exact-head CI and maintainer acceptance; do not mark Done from local evidence alone.



## #425 — .NET 10 Blazor debugger package security update — 2026-10-30

The 2026-10-25 update to GHSA-g27p-qf6j-c96c establishes 10.0.14 as the fixed .NET 10 version for both `Microsoft.AspNetCore.Components.WebAssembly.Server` and `Microsoft.AspNetCore.Components.WebAssembly.DevServer`. On the isolated `v3/issue-425-quality-gates` branch, raised the SSR host package from 10.0.13 to 10.0.14 and all three active DevServer consumers (`Bluent.UI.Demo`, `Bluent.TaskExamples`, `Bluent.OrderDesk`) from 10.0.7 to 10.0.14. No Bluent library API, runtime component code, stable `Dev`/2.x project, package, tag or deployment was changed.

The quality gate now enforces the 10.0.14 minimum on the SSR Server package and on every active `src/**` / `samples/**` DevServer project; added current-version and negative regression tests so 10.0.13 cannot silently pass. The previous 10.0.13-only server guard was insufficient after the Oct 25 advisory update.

Local verification on 2026-10-30: forced `dotnet restore Bluent.sln` PASS; `dotnet list Bluent.sln package --vulnerable --include-transitive` reports **no vulnerable packages**; full `dotnet build Bluent.sln --configuration Release -warnaserror` **0 warnings / 0 errors**; full Release tests **31/31**; quality-gate source contract PASS; quality-gate regression tests **50/50**. Five-package pack/manifest validation and exact-head GitHub Actions are still pending. No NuGet package was published.

The installed local .NET shared runtime on Dev01 is 10.0.12; this change updates the repository's vulnerable package references, not the machine-wide runtime. CI's `setup-dotnet` uses the latest `10.0.x`. Do not describe the host runtime itself as updated.
### #425 completion update — 2026-10-31

PR [#549](https://github.com/vrassouli/Bluent/pull/549) merged exclusively into `bluent-v3` as `e278e202b6730ae91b4c287487d573e0ebb3a7a4`. Issue #425 is closed, Project #5 Status is Done, and Epic #416 checklist is checked. No stable 2.x branch, NuGet publication or deployment was changed.

## #421 Component Lab platform acceptance boundary — 2026-10-30

The canonical Penpot workspace is the source-owned Bluent v3 Design System file `b64f6665-c9ab-80b5-8008-c4ac99d9d000`, page 42 `e775e67c-d9da-804b-8008-cc7c2dd7ecf7`. Added editable board `#421 · Lab platform vs component DoD · REVIEW REQUIRED`, ID `fce13529-02e2-80e4-8008-de96e1fdaca3`, with 21 native editable shapes. It separates the reusable Lab platform acceptance (searchable family catalog, controlled live specimens, copyable Razor, machine-readable source/API coverage, evidence-state distinctions, four-mode browser gates, accessibility/failure-visible QA) from the per-family Definition of Done (approved family design, complete API/state/keyboard/ARIA, Light/Dark/RTL/forced-colors, responsive/browser/native evidence, docs/migration/Skill and maintainer acceptance). Live Penpot readback: 12/12 text shapes fit their text bounds; 0 overflow.

This is a review proposal, not approval. The board requests maintainer acceptance of the Lab platform as a prerequisite to beginning a component while retaining full per-family coverage as each component's own DoD. Current coverage is **18 representative pilots / 66 source families / 0 accepted families**. Do not inflate the metric or mark #421 Done. The two existing page42 Desktop/Mobile designs remain drafts. No public component source/API/CSS was changed by this design step.

## Icon #429 implementation closeout — 2026-11-04

The Icon implementation was delivered on `v3/issue-429-icon` and accepted into the protected v3 integration branch through [PR #558](https://github.com/vrassouli/Bluent/pull/558), squash-merged as `0f1df06f2e0e3dd14cefef33349fa22184f2ff71`. The merged source head was `98256eee490eddf48cfb2a52ca79c19f0dac4ed6`.

- Source-specific Icon roots (CSS font i, trusted SVG span, image img) receive a low-specificity 1em viewport; caller CSS and Style can override it.
- Regular/Filled and Filled-to-Regular fallback remain unchanged; no public Size or Color parameter/variant was added.
- The shared interactive `/components/icons` page covers font/SVG/image sources, inherited sizing, variant switching, fallback, explicit style override, decorative/informative semantics, parent-owned action name and RTL direction-specific glyphs.
- Canonical Icon reference, inventory, changelog and migration row M19 are updated. The SSR host provides a dedicated InteractiveServer wrapper for the shared Icon page.
- Four local browser runs passed: Edge/InteractiveServer 234/234, Edge/WebAssembly 237/237, Chrome/InteractiveServer 234/234, Chrome/WebAssembly 237/237. Both Server runs observed a SignalR _blazor HTTP 101 handshake.
- Exact-head GitHub Actions on `98256eee`: **7/7 workflows succeeded** — Button Runtime, Real Compatibility Browsers, Skill Routing, Documentation Contract, Baseline Quality Gate, Interaction Source Contract and Component Lab Pilot.
- Local verification: full Release solution tests 38/38; Release build 0 warnings / 0 errors; v3 Docs contract 0 findings; v3 Skills contract 0 errors; Docs contract tests 22/22; Skills contract tests 5/5; `git diff --check` passed.
- The four-mode probe records existing unrelated InteractiveServer pointer-value gaps for Slider #442 and RangeSlider #443; they are not Icon failures.
- The source-owned Penpot page 47 and three boards were accepted by the maintainer as DESIGN APPROVED; geometry readback retained 250 / 98 / 153 descendants with zero out-of-bounds elements on each board.
- GitHub Project #5 Status for #429 is **Done** and Issue #429 is closed as completed. The maintainer authorized the owner-side merge after all exact-head CI workflows passed; an independent review submission is not claimed.

**Follow-up boundary:** #552 remains In progress for its broader 18-family Fluent parity audit. The Icon row is implementation-merged and design-approved but remains partial for exhaustive 5,694-glyph matched-state pixel parity, native OS Contrast Themes, native screen-reader speech/AT acceptance and final Fluent gap disposition. No other family is accepted by this closeout. The existing #418 token/theme work also remains independent. Stable `Dev`/2.x, NuGet packages and deployments were not changed; no package was published and no deployment was made.

## Fields showcase repeated-bound ID and label fix — 2026-10-30

Follow-up to the whole-page duplicate-ID finding in [Issue #552](https://github.com/vrassouli/Bluent/issues/552). The original comment highlighted `_timeOnly`, `_timeSpan` and `_dateField`; inspection of the structured Chrome/Edge audit evidence found three additional repeated-binding groups in the same `Fields.razor` page (`_textField`, `_smallTextField`, `_switch`). Fixed the demo composition only: all six repeated-bound groups now use explicit, distinct input IDs; each visible label points to its matching ID; the search-addon field has an explicit accessible name. Removed the now-unused `_nullId` field. No Bluent library component, public API, token or CSS was changed.

Validation on 2026-10-30: `dotnet build src/Bluent.UI.Demo/Bluent.UI.Demo.csproj --configuration Debug -warnaserror` succeeded with **0 warnings / 0 errors**. The new focused live Chromium CDP regression probe passed **Chrome 13/13** and **Edge 13/13**: whole-page ID uniqueness, all 12 affected controls with unique IDs and valid visible-label/ARIA names, and applied Light/LTR, Dark/RTL and emulated forced-colors modes. A 390×844 mobile viewport reported `scrollWidth === innerWidth` in both browsers. Detailed evidence: `docs/v3/quality/evidence/BLUENT-FIELDS-DEMO-ASSOCIATIONS-CHROME.json` and `...-EDGE.json`; repeatable test: `scripts/quality/probe_v3_fields_demo_associations.mjs`. Forced-colors is browser-emulated, not native OS Contrast Themes; no screen-reader certification is claimed. `node --check` and `git diff --check` pass.

This is a demo-composition correction, not evidence that the six underlying component families meet full Fluent 2 parity. Keep the work isolated on `v3/issue-552-fields-demo-ids`, target `bluent-v3`, and retain #552 as In progress until exact-head CI and maintainer review. Stable `Dev`, v2.x, package publication, tags and deployments remain untouched.


## #430 Label implementation checkpoint — 2026-11-07

Started the isolated `v3/issue-430-label` task branch from current `bluent-v3` after the maintainer approved Label's three semantic text roles. The native `<label>` association is preserved; the Info Button is a sibling, named by a localized default with an optional `InfoButtonAriaLabel` override, and uses the shared Popover for Escape/focus restoration/focus-leave cleanup. Required/Disabled remain visual-only states and the required marker is decorative to AT. The three approved roles use source-token fallbacks; no component-only token namespace is introduced. Demo, English/Persian resources, canonical v3 reference, dedicated task Skill, migration M20, additive CLR API snapshot and source regression contracts are recorded. Local Release build is 0 warnings/0 errors and the existing .NET suite is 38/38; focused Label/Popover contracts are 13/13 and 25/25. Real browser Label runtime and native AT evidence remain pending; #430 stays In progress, not Review/Done. No merge/release/stable 2.x change is made.


### #430 Label live-browser checkpoint — 2026-11-07

Real Chrome and Edge headless CDP runs against the Debug Blazor WebAssembly demo route `/components/labels` each passed **14/14** assertions. Both engines verified native `for`/input association, Info Button sibling placement and accessible name, truthful collapsed/expanded disclosure state, required marker hidden from AT, RTL logical gap, focus transfer into Info, keyboard Escape restore, Tab to an in-surface link, Tab/focusout dismissal without focus theft, and 1280px/390px no-overflow geometry. Chrome and Edge JSON evidence is stored in `docs/v3/quality/evidence/BLUENT-LABEL-{CHROME,EDGE}.json`. The shared Popover focus-leave fix uses owner-scoped capture-phase `focusout` and is covered by the 25-test Popover bundle contract. Chromium AX-tree observations are not native screen-reader speech; native OS Contrast Themes and spoken AT remain unperformed. PR browser workflow now runs the Label probe in both real browsers. #430 remains In progress pending exact-head CI and review.


### #430 Label follow-up — complete live-browser matrix, 2026-11-07

The Label Info accessible-name probe was extended to cover both the explicit `InfoButtonAriaLabel` override and the default name generated from the visible Label text plus the active localized resource suffix. Updated live Chrome and Edge runs both passed **14/14**. The default name in these runs used the demo/browser's active English resource with Persian visible text; the `fa-IR` resource is compiled into the library satellite assembly and is also protected by the resource contract, but a browser run with the application UI culture explicitly forced to `fa-IR` has not been claimed. The PR browser matrix now skips the Label-specific job on unrelated PRs that do not contain the Label probe/source, and uploads the corresponding browser evidence when it runs.


### #430 Label 2×2 browser/culture matrix — 2026-11-08

After extending the live CDP probe with a trusted Enter click, Space activation, outside-pointer dismissal and strict culture assertions, all four local runs passed **18/18**: Chrome/en-US, Edge/en-US, Chrome/fa-IR and Edge/fa-IR. The Persian runs verify `navigator.language=fa-ir` and the rendered default Info accessible name `نشانی صورت‌حساب، اطلاعات بیشتر`. Evidence is in `docs/v3/quality/evidence/BLUENT-LABEL-{CHROME,EDGE}[-FA-IR].json`. The probe now honors the exact browser executable supplied by `CHROME_PATH`, matching the PR workflow's selection. Native screen-reader speech and OS Contrast Themes remain untested.


### #430 Label Popover terminal-dispose cleanup — 2026-11-08

The lifecycle review found that owner-level focus-leave listeners were removed when an individual Info Popover closed or was destroyed, but were not explicitly removed if the entire shared Popover manager was disposed while a surface remained open. `Popover.dispose()` now enumerates the remaining focus-leave owners and unbinds every capture-phase listener before finishing manager cleanup. The Popover source/bundle contract now has **26/26** regression tests, including a negative mutation for full-manager disposal cleanup. ESM/global bundles were regenerated and source/dist/published assets match.


### #430 exact-head CI compatibility fix — 2026-11-08

The first PR run exposed one stale #420 source assertion: it assumed only Button-managed menus could own generated `aria-expanded`/`aria-controls`. Label Info is a separate, explicit disclosure owner, not a Button menu. Updated the shared regression to distinguish Button menu, opt-in disclosure and Label Info ownership while asserting Label does not use the Button-menu marker. The #420 source-only lifetime debt gate passes, and all **35/35** interaction primitive tests pass locally. This is a test-contract correction; no runtime behavior was loosened. A follow-up commit is being pushed so exact-head GitHub CI reruns.


### #430 nested-dialog Escape compatibility regression — 2026-11-08

Exact reproduction of the full CI step found the remaining failure in the second suite, `test_v3_popover_foundation_compatibility.py`: its nested-dialog Escape assertion expected only `isOptInDisclosure`. Updated the regression to verify the two distinct scoped disclosure owners (Foundation opt-in and Label Info), while retaining the requirement that unrelated Escape events reach the parent dialog. The complete workflow's three suites now pass locally: **35 + 5 + 3 = 43 tests**, plus the source-only lifetime debt audit.

## #431 Link implementation — 2026-11-09

Started v3/issue-431-link from the latest origin/bluent-v3 commit (b2e2f67d), preserving unrelated dirty state in the original checkout. The implementation retains the existing public API, normalizes null/empty/whitespace destinations once, preserves native anchor navigation and additive callbacks, suppresses callbacks in both disabled modes, applies the approved disabled-navigation ARIA/focus contract, and adds a visible focus ring with forced-colors support. Focused HtmlRenderer tests, an expanded Link showcase and Component Lab samples are included. Penpot page 50 behavior and state/theme/layout boards are linked from #431; their current status remains DRAFT and #418 still owns final token decisions. This is a task-branch engineering checkpoint, not a claim of family acceptance or release.

### #431 Link acceptance evidence — 2026-11-09

The Component Lab was extended with a native anchor target that preserves the live host for callback measurement, a real additive navigation callback counter, explicit RTL sample and disabled action/navigation callback specimen. The browser probe now asserts navigation, target passthrough, Subtle hover/active underline, disabled pointer/Enter/Space suppression, AX role/name, Tab order, focus-visible and forced-colors behavior.

Actual Dev01 browser matrix: Chrome/WebAssembly **255/255**, Edge/WebAssembly **255/255**, Chrome/Published InteractiveServer **252/252**, Edge/Published InteractiveServer **252/252**. Both Server runs established SignalR WebSocket HTTP 101. Evidence: docs/v3/quality/evidence/link-browser-matrix-20261109.json. The shared Component Lab coverage ledger records the four runs but retains representative_only, because its classification describes the 66-family platform ledger rather than the family issue's acceptance.

The canonical Link reference now inventories all direct and inherited public parameters/attributes, defaults and inherited tooltip lifecycle. Design decisions are traced to Penpot page 50, both board IDs and maintainer-approved behavior contract comments on #431. The Penpot page remains labeled DRAFT; no #418 global token values or aliases were approved by this work. Browser forced-colors emulation and browser AX-tree inspection are not presented as native Windows Contrast Themes or spoken screen-reader acceptance.


## TextField #432 execution checkpoint — 2026-11-11

Issue [#432](https://github.com/vrassouli/Bluent/issues/432) remains **In progress** on the isolated `v3/issue-432-textfield` branch. Draft design/API audit PR [#562](https://github.com/vrassouli/Bluent/pull/562) targets `bluent-v3`; it is not the runtime implementation and must not be marked complete.

The shared #421 Component Lab now demonstrates seventeen current-API TextField specimens: live oninput and default onchange, native input and textarea, both textarea resize modes, disabled versus readonly, DigitOnly, AsciiDigits, ArabicToPersianConversion, combined and independent StartAddon/EndAddon, Small/Large sizes, first-render GainFocus, required DataAnnotations/EditContext validation, Bluent Label Display/Required association, native attribute forwarding, and wrapper Class/Style. A seventeenth fixture verifies an independently named EndAddon button stays focusable and Enter-operable beside a disabled input. Focused Chromium CDP checks passed on 2026-11-11 in **Chrome and Edge × WebAssembly and published InteractiveServer**; the Server runs completed real SignalR HTTP 101 handshakes. The expanded evidence is recorded in `docs/v3/quality/COMPONENT-LAB-COVERAGE.json` and the task contract. The demo project Debug build succeeded with 0 errors; four existing NU1903 advisories for `Microsoft.AspNetCore.WebUtilities` 10.0.7 remain visible and were not suppressed.

This is evidence for the **existing v2/current API baseline**, not v3 TextField source, approved Fluent parity, native Windows contrast or AT acceptance. No production TextField source/CSS or 2.x release assets changed. #418 is in Review but token names/values and production mappings still require acceptance; do not wire provisional tokens into TextField CSS. Next: finish API/design review, obtain #418 token acceptance, then implement v3 and complete the remaining validation, docs/Skill, migration and acceptance matrix.


## TextField #432 follow-up checkpoint — 2026-11-11

GitHub CI on exact head 23d733aca0060192800cf328fa28f24895ddef06 is fully green: Component Lab Chrome/Edge × WASM/InteractiveServer 4/4; Compatibility browser jobs 4/4; Label/Info Chrome/Edge × en-US/fa-IR 4/4; Release build/tests/five-package validation; Evidence policy; and Documentation Contract. Full shared Component Lab counts are 266/266 per WASM run and 263/263 per Server run, not TextField-only counts. No package was published.

Penpot page 19 reflow preview was moved 85px right; a new export verifies it no longer overlaps the wide second field. This is a geometry/readability correction only. Pages 17–20 remain DRAFT; no token or maintainer approval is implied. #418 is Review and #432 remains In progress.


## TextField #432 interactive-addon regression checkpoint — 2026-11-11

The seventeenth current-API specimen covers an independently named Clear button in EndAddon beside a disabled input. Local browser verification confirms the action remains enabled/focusable, receives Tab from the previous input, and activates on Enter while the native input stays disabled. Final Dev01 four-mode matrix: 269/269 full shared Component Lab assertions in each WASM browser and 266/266 in each Server browser (1070/1070 aggregate); all 19 TextField-targeted checks pass in every run. InteractiveServer completed SignalR HTTP 101 handshakes; browser cleanup remaining=0. #432 remains In progress and #418 remains Review; this is not v3 product acceptance or Penpot sign-off.


## TextField #432 clipboard-paste and composition observation — 2026-11-11

Three actual Ctrl+V clipboard-paste checks now cover DigitOnly, AsciiDigits and ArabicToPersianConversion. A synthetic DOM insertCompositionText/isComposing observation records current v2 setter behavior, but is not a physical/native IME test. Final local Dev01 matrix: 273/273 full shared Lab assertions per WASM browser, 270/270 per Server browser, 1086/1086 aggregate; all 23 TextField-targeted checks passed in all four Chrome/Edge x WASM/InteractiveServer runs. Server completed SignalR HTTP 101; browser cleanup remaining=0. Real OS IME, caret/selection, transform-flag combinations, accessibility and design acceptance remain open. #418 is Review; #432 remains In progress.

## TextField #432 quality-gate security remediation — 2026-11-13

Exact-head CI on `861adc9e9dd0e7c2942d77db8e7c225f3a34a693` had all browser, Component Lab, evidence-policy and documentation jobs green; the sole failing job stopped in the Release build at NU1903 for `Microsoft.AspNetCore.WebUtilities` 10.0.7 (GHSA-x33c-w48q-qrgc). Updated direct .NET 10 ASP.NET Core / Extensions package references from 10.0.7 or 10.0.14 to patched 10.0.15 across ten library/demo/sample project files on the isolated #432 task branch. No warning suppression was added and stable/v2 branches or release assets were not touched.

Local validation after the update: solution restore succeeded; full Release solution build with `-warnaserror` succeeded; solution tests passed 46/46; Component Lab pilot contract and generated queue validation passed; Node Probe syntax and `git diff --check` passed. The separate `dotnet list package --vulnerable` command stalled during NuGet report retrieval and was cancelled, so a standalone vulnerability inventory is not claimed. The new exact-head GitHub workflows must still verify this package bump.

The package remediation unblocks the prior Release-build failure but does not satisfy TextField #432. The 23 targeted assertions per mode / 1086 total shared Component Lab assertions test the existing API, not a v3 TextField implementation. #418 token acceptance, Penpot maintainer sign-off, native IME/caret/selection, v3 runtime/API/CSS, accessibility/RTL/theme checks, docs/Skill/migration and final acceptance remain open. #432 remains In progress; PR #562 remains open and unmerged.


The first CI run on the package-remediation commit then exposed two stale fail-closed test fixtures in `scripts/quality/test_v3_quality_gate_contract.py`: they asserted the repository still contained `10.0.14`, then tried to downgrade it to `10.0.13`. Updated the quality-contract checker minimum for the ASP.NET Core `WebAssembly.Server` and `WebAssembly.DevServer` packages to `10.0.15`, and changed each negative control to inject `10.0.14` into a copy of the current project text. All **50/50** quality-contract tests and the standalone checker now pass; the negative controls still prove that the vulnerable pre-fix patch is rejected.

## TextField #432 — full transform matrix and final local verification — 2026-11-13

Branch: `v3/issue-432-textfield` → `bluent-v3`; PR #562 remains open. The latest engineering changes are recorded in the task branch; exact-head GitHub CI must run on the next evidence commit.

### Current-API Component Lab coverage expansion

Expanded the shared Component Lab TextField section to **21 live specimens** on the existing released/v2 API. The three transform flags (`DigitOnly`, `AsciiDigits`, `ArabicToPersianConversion`) now have all **eight on/off combinations** represented: none, each single flag, each pair and all three. Each multi-flag combination has a real browser Ctrl+V clipboard test. The two final pairwise cases verify both behavior and ordering:

- `DigitOnly + AsciiDigits`: mixed-script paste filters to Unicode decimal digits, then converts Persian/Arabic-Indic numerals to ASCII (`123456`).
- `DigitOnly + ArabicToPersianConversion`: filtering happens first and Arabic letter variants are normalized; digit script remains Persian/Arabic-Indic because `AsciiDigits` is not enabled (`۱۲٣٤56`).
- `AsciiDigits + ArabicToPersianConversion` and all three flags are also exercised with real Ctrl+V; the all-three path is additionally exercised through native browser text insertion and bound-model feedback.

The copyable Razor example includes all combined cases and their backing state. The browser Probe checks the rendered value and bound status after native clipboard operations, not just the DOM input value. The suite has **28 explicitly named TextField-targeted checks per run**; the full shared Component Lab counts are distinct from that subset.

### Four-mode local browser evidence

Final local Dev01 runs on the 21-specimen / 28-check source passed:

| Browser / render mode | Full shared Component Lab | TextField-targeted | SignalR / cleanup |
|---|---:|---:|---|
| Chrome / WebAssembly | 278/278 | 28/28 | no JS errors; cleanup remaining 0 |
| Edge / WebAssembly | 278/278 | 28/28 | no JS errors; cleanup remaining 0 |
| Chrome / published InteractiveServer | 275/275 | 28/28 | WebSocket HTTP 101; no JS errors; cleanup remaining 0 |
| Edge / published InteractiveServer | 275/275 | 28/28 | WebSocket HTTP 101; no JS errors; cleanup remaining 0 |

Aggregate: **1106/1106 full shared Component Lab assertions across four runs**. The 28 TextField checks are a subset, not an extra 112 checks. Each run completed browser/profile cleanup with `remaining=0`.

Additional validation after the ComponentLab markup update: `python scripts/quality/check_v3_component_lab.py` passed; generated family queue `--check` passed; Node Probe syntax passed; quality-gate contract tests passed **50/50**; full `dotnet build Bluent.sln --configuration Release --no-restore -warnaserror` passed; full `dotnet test Bluent.sln --configuration Release --no-build` passed **46/46**; `git diff --check` clean.

### Boundaries / remaining acceptance

This evidence is still a **current v2/released-API regression baseline**, not implementation acceptance for a v3 TextField. No production TextField API/C#/CSS or stable/v2 assets were changed. The composition event is a synthetic DOM `insertCompositionText`/`isComposing` observation only; physical OS IME behavior, composition cancel/commit, caret and selection preservation remain unverified.

Penpot pages 17–20 remain **DRAFT** and #418 remains Review; final token vocabulary/values and maintainer design sign-off are not approved. Do not use provisional tokens to author final product CSS. Still open: actual v3 TextField runtime/API/CSS, final Penpot/token approval and parity review, responsive/RTL/theme/forced-colors visual acceptance, native keyboard/accessibility/screen-reader review, real OS IME/caret/selection, component documentation/Skill/migration and exhaustive product acceptance. #432 remains In progress; PR #562 remains open and unmerged. No package publish or deployment.

The prior exact-head CI on `7d8ead3b` was green; this expanded 21-specimen matrix is not yet on that head. Run GitHub CI on the next pushed evidence commit and verify every job before updating the status again. The standalone `dotnet list package --vulnerable` report remains unverified because NuGet report retrieval stalled; the 10.0.15 security package remediation, restore, warning-as-error Release build and tests are successful, but do not claim the separate inventory command passed.

## TextField #432 exact-head CI closeout and API audit follow-up — 2026-11-13

The full GitHub exact-head matrix on `160c26bc3a0fcc482e78080bfdcd3062ff4942d8` completed **23/23 checks across seven workflows**, with zero failures and zero pending. This includes Release build/tests/five-package validation; Evidence Policy; Documentation Contract; compiled/public-component Census; Button runtime; interaction source compile and four real Popover runs; four real Component Lab runs; and eight Compatibility jobs (Chrome/Edge × WASM/Server plus Label/Info × Chrome/Edge × en-US/fa-IR). The isolated Edge/WASM retry also passed native Chromium site zoom at 200% and 400% (13/13 per zoom, settled overflow 0, owned-process cleanup remaining 0). The earlier attempt's transient 6px initial Chart.js canvas snapshot/label-focus timeout is not a persistent failure; the retry and final workflow passed.

Live GitHub Project #5 state checked 2026-11-13: #418 Review; #419 Done; #420 Done; #421 In progress; #425 Done; #432 In progress. PR #562 remains open and targets `bluent-v3`. Penpot pages 17–20 contain the four TextField design-review boards, all still explicitly DRAFT. This work does not promote #432 to Review/Done and does not approve #418 token values or the Penpot designs.

The canonical `docs/v3/design/TEXTFIELD-DESIGN-AND-API-CONTRACT.md` has now been corrected to enumerate the inherited InputBase/Bluent field-base surface, distinguish public properties from Razor parameters, record all eight current transform combinations, update the 21-specimen/28-check evidence and four-mode totals, and reflect live Project #5 dependencies. This is documentation/audit only; it adds no v3 runtime or production styling. The standalone `dotnet list package --vulnerable` report remains unverified because NuGet report retrieval stalled; package remediation to 10.0.15, restore, Release `-warnaserror` build and 46/46 solution tests are verified.


## TextField #432 — automated source/API drift guard — 2026-11-13

Added `scripts/quality/check_v3_textfield_contract.py` plus `test_v3_textfield_contract.py`, wired into `.github/workflows/v3-docs-contract.yml` and its `paths` filters. It compares the six direct TextField parameters and documented types/defaults, verifies the inherited Bluent base parameters and framework API rows, native input/textarea branches, binding/attribute behavior, and setter transform order. It also requires the workflow to remain wired to the checker. **Twelve tests** pass (positive baseline plus negative API/source/transform/textarea/evidence/workflow mutations). All mutation tests use temporary copies; the real checkout is left untouched. `check_v3_textfield_contract.py`, existing docs checker and `git diff --check` pass. PyYAML is not installed in the Dev01 environment, so no local PyYAML parse is claimed; GitHub Actions will parse and execute the updated workflow after push.

This guard adds no runtime code or CSS. It protects the existing current-v2 API baseline and the accuracy of the v3 design/API contract only. The v3 implementation and design/token sign-offs remain open.

## TextField #432 — isolate value normalization for direct .NET regression tests — 2026-11-13

On the isolated `v3/issue-432-textfield` branch, extracted the existing `DigitOnly` → `AsciiDigits` → `ArabicToPersianConversion` sequence from `TextField.ValueStringProxy` into the internal, renderer-independent `TextFieldValuePipeline.Normalize` helper. The TextField setter delegates to this helper and still assigns the result to `CurrentValueAsString`. It reuses the same existing string extensions and preserves the current order; it adds no public parameter, component, markup, CSS, token or v3-facing API. `InternalsVisibleTo` is limited to the existing test assembly.

Added ten NUnit cases: all eight on/off combinations of the three flags, plus null and empty input. The source/API guard now verifies setter delegation and helper ordering, including negative mutation coverage; its suite passes **13/13**. The v3 Docs Contract workflow path filter now includes the helper's project/test dependencies.

Local verification on this working tree: focused pipeline tests **13/13**; full Release build with `--warnaserror` **0 warnings / 0 errors**; full solution tests **56/56**; v3 docs contract **0 findings**; Markdown link checker **171 files**; TextField source guard and **13/13** guard tests pass; `git diff --check` clean. Exact-head GitHub Actions have not yet run for this change.

This is a behavior-preserving refactor and direct .NET unit coverage of the existing value transformations, not the v3 TextField runtime/API/CSS or browser/IME acceptance. Penpot pages 17–20 and #418 token vocabulary/values remain unapproved; visual implementation remains behind those design gates. Issue #432 remains In progress and PR #562 remains open. No stable/v2 branch, NuGet release or deployment was changed.

## TextField #432 — mid-string normalization caret observation — 2026-11-13

A temporary, one-run probe was added to the existing #421 Component Lab browser script and restored immediately after the run. In the live current-v2 `AsciiDigits` TextField, value `12345` with a collapsed caret at index 2 received a Persian digit insertion dispatched through Chromium CDP Input.insertText `۹`. The bound value correctly normalized to `129345`, but the resulting native `selectionStart`/`selectionEnd` were both 6, moving the caret to the end rather than retaining its mapped position at index 3. The WebAssembly Component Lab run passed its existing assertions plus this one observational check; the temporary source was restored and `git status` was clean. This is a browser/CDP current-v2 observation, not a physical OS IME test.

The canonical TextField contract now has **24 planned acceptance scenarios**. New `TF-TRANSFORM-005` requires the v3 implementation to map caret and selection offsets through normalized prefixes, including mid-string digit conversion and selected ranges. `TF-TRANSFORM-004` now separates transform composition/IME commit-cancel testing from caret mapping. The fail-closed TextField source/API checker now requires the new scenario and has a negative test proving its removal is rejected. No component API, Razor, CSS, design token, v2 release, or product runtime code changed.

Penpot pages 17–20 remain DRAFT and #418 token vocabulary/values remain unapproved; no runtime styling work is authorized by this documentation-only acceptance refinement. Issue #432 remains In progress; PR #562 remains open and targets `bluent-v3`.

## TextField #432 — exact-head CI closeout — 2026-11-13

Exact-head GitHub Actions for `233bf2207acbb4106bcb875e3a1eac8c42bb4da2` completed **23/23 jobs successfully across all seven workflows, with zero failures and zero pending jobs**:

- Baseline Quality Gate: 2/2 — evidence policy; Release build, tests and five-package validation.
- Real Compatibility Browsers: 8/8 — Chrome/Edge × WebAssembly/InteractiveServer plus Label/Info en-US/fa-IR.
- Documentation Contract: 1/1 — includes the TextField source/API guard and caret-scenario negative test.
- Component Lab Pilot: 4/4 — Chrome/Edge × WebAssembly/InteractiveServer.
- Interaction Source Contract: 5/5 — source/consumer compile plus four real Popover modes.
- Button Runtime Contract: 1/1.
- Public Component Census: 2/2 — source/family snapshot and compiled CLR export baseline.

Exact run records: `43416474367`, `43416474377`, `43416474380`, `43416474385`, `43416474274`, `43416474322`, and `43416474179` respectively.

Local verification on the same head: TextField source/API contract guard passed; focused guard tests **14/14**; v3 docs contract **0 findings**; Markdown links **171 files**; `git diff --check` passed; worktree was clean at push. This exact-head CI closeout supersedes the earlier 'still running' checkpoint for `233bf220`.

This proves the shared repository quality and compatibility workflows on the current branch head; it does **not** implement the v3 TextField or prove caret/selection preservation, physical OS IME, native accessibility, or Penpot parity. #418 remains Review with its token/API approval still outstanding, Penpot TextField pages 17–20 remain DRAFT, #432 remains In progress and PR #562 remains open/unmerged. No stable/v2 branch, NuGet package, release or deployment was changed.


## TextField #432 — Penpot model and contrast audit — 2026-11-13

Audited the connected **Bluent v3 Design System** Penpot file without changing its contents. Pages 17–20 are the four #432 design boards; page 17 contains all 28 unique State × Appearance combinations and the four boards have zero measured descendants outside their bounds. The source variant set on page 16 has four non-empty Penpot variantError metadata records, while their variantProps still contain the intended values.

Calculated text contrast for the 28 TextField sample text nodes using each node's actual containing input-surface fill. Active Outline, Filled lighter and Underline placeholders are 4.74:1. The five active Filled darker state placeholders are **4.347:1** (#62758a over #f5f5f5), below the 4.5:1 normal-text threshold and requiring a design correction. Four Disabled examples are 2.314–2.523:1 and are retained as disabled-state review examples; four ReadOnly values are 9.218–10.05:1. The Dark anatomy and black forced-colors samples pass when compared with their actual inner surfaces.

The Penpot model and SVG markup can be inspected, but the PNG export endpoint returned a network fetch error and page activation timed out. No rendered PNG/pixel-parity review or maintainer sign-off is claimed; pages 17–20 remain DRAFT. No shapes or product source were modified. Keep the contrast/variant metadata findings open for design review and do not substitute unapproved #418 tokens or arbitrary colors.

Latest prior exact-head GitHub CI on 1a4bfe87329a36b8f174dfa83652941a556003ae: all seven workflows succeeded (23/23 jobs). This audit is documentation/evidence only; #418 remains Review, #432 remains In progress, and PR #562 remains open/unmerged. No v3 runtime implementation, merge, package publish, deployment, or stable/v2 changes are claimed.

## TextField #432 — Penpot visual review and exact-head CI — 2026-11-13

The Penpot MCP connection is live again on the owned **Bluent v3 Design System** file. All four TextField boards (pages 17–20) were successfully exported as PNG and visually reviewed. Page 17's 28-state/appearance matrix is complete and readable; pages 18–20 visibly cover anatomy/addons/textarea/sizes/RTL, keyboard/forced-colors/reflow, and Fluent reference/state precedence. This supersedes the earlier PNG-export failure noted in the prior audit. The boards remain DRAFT; visual review is not maintainer sign-off or runtime parity.

The four page-16 `variantError` metadata records remain open even though their `variantProps` show the intended pairs. A reversible `setVariantProperty` probe (temporary value then original value) and a reversible element-name probe did not clear the diagnostic; `variantError` has a getter and no setter. No persistent design mutation was left. Do not reconstruct the component set to hide these warnings without a safe design review.

The five active Filled darker placeholders still measure **4.347:1** (`#62758a` on `#f5f5f5`). No color was substituted; use only the final #418 approved token mapping after its maintainer acceptance. The current #418 project state is still Review, so runtime CSS based on preview token names/values remains gated.

GitHub Actions for exact head `741aa3331b3dd87910ba0d7f71ef7377c835cc5d` completed **7/7 workflows successfully**: Documentation Contract, Public Component Census, Baseline Quality Gate, Component Lab Pilot, Button Runtime Contract, Interaction Source Contract and Real Compatibility Browsers. This is shared repository/branch quality evidence, not v3 TextField acceptance. #432 remains In progress, PR #562 remains open/unmerged and targets `bluent-v3`; no stable/v2 branch, package, release or deployment changed.

## TextField #432 — Penpot variant metadata repaired; placeholder role sent to #418 — 2026-11-13

Repaired the four invalid page-16 TextField variant-name metadata records in the owned Penpot file. The fix had to be applied to each original main-instance shape while page 16 (`e31294c6-7c55-805f-8008-c51213e75deb`) was the active page; changing the library wrapper name or editing from another active page did not clear the diagnostic. After editing the four originals and reopening page 16, the source model reports **28 variants / 28 unique State × Appearance pairs / zero `variantError` values**. All State and Appearance property values are unchanged; no geometry, fills, text, size, position or membership changed.

Investigated the remaining Filled darker placeholder contrast issue. Current `#62758a` on `#f5f5f5` measures **4.3472:1**. Across all 20 emitted theme files (10 brands × Light/Dark), existing neutral roles yield:

- `--colorNeutralForeground4`: Light `#707070` = **4.5423:1** on the TextField specimen; Dark `#999999` = **5.1064:1** on `#292929`.
- `--colorNeutralForeground3`: Light `#616161` = **5.6807:1**; Dark `#adadad` = **6.4827:1** on `#292929`.

The preview schema has no explicit placeholder semantic/component token. Fluent React v9 evidence points to FG4, but that is not a universal Fluent rule and the TextField design crosswalk distinguishes React Input from Web Components TextField. A downstream role decision request is now posted on #418 PR #500 (comment `6855027097`), comparing FG4, FG3 and a dedicated placeholder role. No role is selected, no preview or Penpot colors were changed, and no product CSS/runtime work is authorized. #418 remains Review; #432 remains In progress.

A separate Penpot decision aid was added below the existing page-19 TextField acceptance board: **`#432 · Placeholder role comparison · DRAFT`**, page `343383cb-23d3-80b8-8008-ec440d228749`, board `07d10be0-910e-8048-8008-f09180896f55` (1850 × 540). It compares the existing neutral FG4 and FG3 source roles with measured Light/Dark contrast pairs and the current placeholder baseline. All 25 children are in bounds and the exported PNG was visually reviewed. The original page-19 board and the TextField variant specimens were not changed. Both source roles remain unapproved; no token bindings, placeholder color, CSS or runtime code changed. The review request is tracked in #418 PR #500 comment `6855027097`.
The pinned upstream source was verified by downloading `@fluentui/web-components@3.1.3` with `npm pack` (package metadata confirms `3.1.3`; its SHA-512 integrity matches the stored #552 reference-version record). Its compiled `text-input.styles.css` maps normal `.control::placeholder` to `colorNeutralForeground4`, disabled placeholder to `colorNeutralForegroundDisabled`, and the `filled-darker` root background to `colorNeutralBackground3`.

This corrected the earlier Dark contrast comparison, which mistakenly used BG1 `#292929`. The actual emitted #418 Dark BG3 is `#141414`; Light BG3 is `#f5f5f5`. Across the ten brand themes, FG4 (`#707070` Light / `#999999` Dark) measures **4.5423:1** Light and **6.4663:1** Dark against BG3. FG3 (`#616161` / `#adadad`) measures **5.6807:1** Light and **8.2092:1** Dark. Current `#62758a` on Light BG3 is still **4.3472:1**. FG4 is the direct pinned Fluent source role; its Light contrast pass is narrow (0.0423:1 headroom). FG3 provides more headroom but is a visually stronger departure.

Updated the editable page-19 DRAFT comparison board `07d10be0-910e-8048-8008-f09180896f55`; corrected Dark surface and ratio captions, re-exported and visually reviewed, 25/25 shapes in bounds. The original matrix and product colors are unchanged. The #418 request comment `6855027097` recommends an approved semantic mapping sourced from FG4 for ordinary placeholders and FGDisabled for disabled placeholders. No token is approved or consumed, and no CSS/runtime implementation is authorized until #418 decides.

Added a second separate **DRAFT** Penpot visual study below the page-19 decision board: `#432 · Filled darker placeholder contrast study · DRAFT`, board `07d10be0-910e-8048-8008-f095c3e3c41c` (1850 × 520). It shows Rest/Hover/Pressed/Focus/Error in five columns, with the current placeholder `#62758a` (4.3472:1) and pinned Fluent 3.1.3 FG4 candidate `#707070` (4.5423:1) on identical BG3 `#f5f5f5` surfaces. All 53 children are in bounds, PNG exported and visually reviewed. Disabled placeholder remains FGDisabled; ReadOnly shows a value.

The original page-17 28-state matrix and earlier page-19 comparison board are unchanged. Re-opening page 16 after creating the study still verifies 28 variants / 28 unique State×Appearance pairs / zero variant metadata errors. This is design-review evidence only; no component color, token binding, CSS or runtime was changed while #418 semantic approval remains pending.

Exported and visually reviewed all four primary TextField Penpot boards on 2026-11-13: page 17 full 28-state matrix, page 18 anatomy/sizing/RTL, page 19 keyboard/forced-colors/reflow, and page 20 Fluent crosswalk/state precedence. Each export was legible with no clipped fields, labels or captions. No additional visual geometry defect was found. This is a visual-export check only; all four boards remain DRAFT and no maintainer design approval, runtime parity, native forced-colors or AT sign-off is inferred.
## TextField #432 — #421 platform-acceptance clarification — 2026-11-13

The original #421 acceptance-boundary entry above records the state before the maintainer decision. On 2026-11-02, the project owner explicitly accepted the reusable Component Lab platform contract as an independent prerequisite for starting component work (GitHub issue #421 comment `6573052748`). That acceptance is distinct from closing #421: the issue remains In Progress for the wider 66-family ledger (last measured 66 source families / 18 representative pilots / 16 browser specimens / 0 fully accepted families).

For TextField #432, the shared Lab platform is therefore **not an outstanding start gate**. Its accepted platform can be used for TextField-specific scenarios. The TextField family still owes its own exhaustive runnable demo, API/state/evidence mapping, browser/accessibility verification, docs/migration/Skill, and maintainer acceptance under its own Definition of Done. This does not imply the current-API pilot is a v3 TextField implementation.

The active external foundation decision for token-bound TextField styling remains #418: the ordinary/disabled placeholder semantic/public mapping has been recommended from the exact pinned Fluent Web Components 3.1.3 source (FG4 / FGDisabled) but has not been approved. The four primary TextField Penpot boards remain DRAFT. No public token alias or production styling is consumed until #418 acceptance.

Latest exact-head verification for `2a7584e31bae74a8901d761ba09f60f64dd3a407`: **23/23 GitHub jobs passed across seven workflows**. PR #562 remains open and mergeable against `bluent-v3`; #432 remains In Progress. No stable/v2 branch, package, release or deployment changed.

## TextField #432 — native selection preservation implementation slice — 2026-11-13

Implemented the current-API TextField repair for TF-TRANSFORM-005 on the isolated v3/issue-432-textfield branch. This is not the completed v3 TextField API, not a full 24-scenario family acceptance, and not an authorization to merge or release.

The pure TextFieldValuePipeline.NormalizeWithSelection helper maps both native UTF-16 selection offsets by normalizing each source prefix, preserving selection direction and clamping out-of-range offsets. The component commits the normalized string to InputBase<string?>, retains EditContext, and maps the native input/textarea range after render. A per-element capture-phase input listener snapshots the post-edit selection synchronously before Blazor delegated input handler; the one-shot snapshot is consumed and listener/cache are cleaned up on component disposal. Unsupported native selection APIs remain no-op.

The regression was exercised with real CDP native text insertion: 12345, caret index 2, insert Persian ۹ → DOM and Blazor model 129345, caret/selection index 3. Final current-source Component Lab runs:
- Chrome/WebAssembly: 283/283, cleanup remaining=0.
- Chrome/InteractiveServer: 280/280, cleanup remaining=0.
- Edge/WebAssembly: 283/283, cleanup remaining=0.
- Edge/InteractiveServer: 280/280, cleanup remaining=0.

All four runs reported the same final value and selection offsets, no HTTP asset failures and no unhandled JavaScript exceptions. The shared Lab also records pre-existing unrelated InteractiveServer Slider/RangeSlider known gaps under #442/#443; those are not TextField failures. The shared Lab 18 representative pilots do not complete TextField own exhaustive demo/DoD.

Local automated checks include value-pipeline NUnit tests, fail-closed source/contract mutation tests, docs contract tests, Component Lab source contract and the Release Bluent.UI build. Exact results are in PR #562 and its exact-head CI checkpoint once pushed. Browser composition simulation is not physical OS IME certification; native screen-reader/OS forced-colors acceptance and selected-range coverage across all transformations remain open. The four primary Penpot boards remain DRAFT and #418 semantic token/public placeholder approval remains outstanding. Therefore #432 stays In Progress and PR #562 stays open/unmerged; no stable/v2 source, package, release or deployment changed.

## TextField #432 — native range, textarea and UTF-16 verification expansion — 2026-11-13

Expanded the current-API selection-preservation regression evidence without changing the public API or production component implementation. The NUnit pipeline suite now covers selected-range mapping for all eight combinations of `DigitOnly`, `AsciiDigits` and `ArabicToPersianConversion`, plus UTF-16 offsets after a supplementary Unicode character. The focused suite is **24/24** (previously 15).

The Component Lab now exposes a real `DigitOnly + AsciiDigits` textarea specimen with `oninput` model feedback. Its copyable Razor example matches the rendered specimen. The real browser probe now covers (1) native Persian-digit insertion after an emoji in an input, preserving the mapped UTF-16 caret, and (2) a backward textarea selection, preserving both mapped endpoints, `selectionDirection=backward`, focus and Blazor model value.

Fresh current-source production browser matrix, all assertions passed:
- Chrome / InteractiveWebAssembly: **289/289**, cleanup remaining=0.
- Edge / InteractiveWebAssembly: **289/289**, cleanup remaining=0.
- Chrome / InteractiveServer: **286/286**, cleanup remaining=0.
- Edge / InteractiveServer: **286/286**, cleanup remaining=0.

All four runs observed the input value `😀192345` with caret `[4,4]`, and textarea value `192` with selection `[1,2]`, direction `backward`, focused and bound. The existing mid-string insertion still yields `129345` with caret `[3,3]`. Each run had zero HTTP asset failures and zero unhandled JavaScript exceptions. These are Component Lab representative runtime checks, not exhaustive TextField acceptance or native operating-system IME/screen-reader/forced-colors certification.

Additional checks on the same working tree: TextField source contract **20/20**, TextField contract mutation tests **20/20**, focused NUnit **24/24**, Component Lab source checker PASS, Node syntax check PASS, and `git diff --check` PASS. Exact-head GitHub CI is still pending for the follow-up commit; the previous `d1dacbff` head had all seven workflows green. #432 remains In Progress and PR #562 remains open/unmerged. TextField design boards pages 17–20 remain DRAFT, #418 placeholder-role approval is still pending, and exhaustive 24-scenario family acceptance, migration/Skill, and maintainer sign-off remain open. No stable/v2 branch, package, release or deployment changed.

### TextField #432 — 2026-11-14

- Branch: v3/issue-432-textfield → bluent-v3; PR #562 remains open; GitHub Project #5 issue #432 remains In progress.
- Added source-backed state/validation behavior and the focused /components/text-fields showcase; API remains the six direct v2 parameters plus existing inherited InputBase/field contract. No speculative Appearance/HelperText/ErrorMessage/ReadOnly API was published.
- Added TextField state-layer stylesheet using existing global Fluent role variables, including invalid/focus precedence, readonly/disabled/multiline, forced-colors and reduced-motion.
- Added 30 positive/negative source/API/demo contract tests. They pass. The focused Demo project Release build passed with zero warnings/errors.
- Penpot TextField pages 17–20 remain DRAFT. #418 is still Review; final token roles/mappings and maintainer design decision remain gates. New-route real-browser validation and native OS/AT are pending.
- Do not merge to Dev or publish/release. Existing 2.x behavior and stable branches remain untouched.

### TextField #432 — four-mode browser evidence — 2026-11-14

- Real Chrome/Edge CDP: 23/23 each on WebAssembly and InteractiveServer; 92/92 aggregate assertions.
- Four JSON/PNG evidence pairs are stored in docs/v3/quality/evidence/BLUENT-TEXTFIELD-*.{json,png}. Every run had zero runtime signals and zero QA-owned browser processes after cleanup.
- Added a real InteractiveServer compatibility host that reuses /components/text-fields and added a permanent Windows GitHub Actions matrix to .github/workflows/v3-compatibility-browsers.yml.
- Exact-head GitHub Actions for the new CI matrix await push. Native Windows Contrast Themes, spoken screen-reader acceptance and physical OS IME testing are not claimed.
- Keep #432 In progress until #418 token mapping and TextField Penpot design are approved and PR #562 is reviewed/merged into bluent-v3. Do not merge to stable Dev or publish packages.

## TextField #432 implementation, asset pipeline and four-mode runtime verification — 2026-11-14

The existing task branch `v3/issue-432-textfield` now contains the native Blazor `InputBase<string?>` TextField implementation, validation semantics, explicit readonly/invalid/multiline states, transform/caret-preservation pipeline, focused showcase, InteractiveServer probe route, component reference, family Skill, migration/coverage records, and a fail-closed API/demo/browser-CI guard. Existing 2.x code and stable `Dev` remain isolated.

The actual published asset path is now verified: `src/Bluent.UI/package.json` declares the Sass compiler and a cross-platform `build:scss` entrypoint that compiles `components.scss` to the tracked `components.css`; the existing BundlerMinifier build produces `wwwroot/bluent.ui.components.css` and `.min.css`. The JS package clean-installs and builds ESM/Global bundles; Debug build copies the generated JS files into `Bluent.UI/wwwroot`. The exact-head browser workflow repeats both npm clean installs/builds before building and launching either host. A local `Bluent.UI.1.0.0.nupkg` pack was inspected and contains minified component CSS plus both JS bundles; this was a validation artifact, not a publication.

Local verification on 2026-11-14: TextField guard **39/39**; Docs contract **0 findings**; local Markdown links **172 files**; full Solution Release and Debug builds with `-warnaserror` **0 warnings / 0 errors**; full solution .NET tests **70/70**; clean npm install/build for both JS and Sass packages; focused live browser matrix **92/92** (Chrome/Edge × WebAssembly/InteractiveServer, 23/23 each), with zero HTTP/JS diagnostics and QA browser cleanup `remaining=0`. Four JSON/PNG artifacts are committed alongside the test probe. The Sass compiler emits existing legacy Bootstrap/import deprecation notices; compilation succeeds and .NET builds remain warning-free.

**Acceptance boundary:** #432 remains **In progress** and PR #562 remains open against `bluent-v3`; this checkpoint is not merge/release approval. Penpot pages 17–20 remain DRAFT, #418 remains Review and owns final public token/semantic mapping, and native OS IME, Windows Contrast Themes and spoken assistive-technology acceptance remain unperformed. Exact-head GitHub Actions initially passed both WASM browsers but exposed an InteractiveServer binding timeout on the hosted runner; the same route passes locally in Chrome and Edge with an HTTP 101 SignalR WebSocket. The current probe/workflow revision preserves browser network/SignalR events and host stdout/stderr to diagnose the runner-only discrepancy. Exact-head CI must pass before acceptance. No merge, NuGet publication, stable/v2 release or deployment occurred.

## TextField #432 — InteractiveServer readiness and final local matrix — 2026-11-14

The first hosted-runner attempt exposed a test-harness race: static SSR markup was visible before the InteractiveServer circuit completed its first render, so the probe could dispatch the initial bind event too early. The SSR probe route now emits `#textfield-interactive-ready` only after its first `OnAfterRenderAsync`; the browser probe waits for this marker before touching any field. The source/API guard requires the exact predicate and marker, and two negative mutation tests prevent either readiness half from being removed silently.

Final local validation after this change: TextField guard **43/43**; component reference/docs contract **0 findings**; Markdown links **172 files**; full Solution Release build with `-warnaserror` **0 warnings / 0 errors**; full solution .NET tests **70/70**; live browser matrix **94/94** (Chrome/Edge × WASM 23/23 each; Chrome/Edge × InteractiveServer 24/24 each). Both Server runs recorded `_blazor/negotiate` HTTP 200 and SignalR WebSocket HTTP 101. All four JSON/PNG artifacts are refreshed; no browser JS/console/HTTP failures and browser cleanup `remaining=0`.

**Current acceptance boundary:** the readiness correction is locally verified; exact-head GitHub Actions for the new commit must also pass. #432 remains **In progress**, PR #562 remains open/unmerged against `bluent-v3`, #418 remains Review for token approval, and Penpot pages 17–20 remain DRAFT. Native OS IME, Windows Contrast Themes and spoken assistive-technology acceptance are not claimed. No NuGet publication, stable/v2 merge, deployment or release occurred.

## TextField #432 — GitHub Actions host lifecycle fix — 2026-11-14

The hosted runner terminated the background .NET host as an orphan between GitHub Actions steps. The host was being started in one step and the browser probe was running in the next; local execution therefore passed while hosted InteractiveServer jobs received connection refused. The browser workflow now starts the selected host, polls readiness, runs the real browser probe and tears down the host/browser processes within **one PowerShell step**. This preserves the host process for the whole probe and keeps cleanup deterministic. The scoped TextField contract extracts that exact YAML step and requires `Start-Process`, `Invoke-WebRequest`, the probe command, host `taskkill`, and retained logs within the same step; two negative mutations prevent splitting probe or cleanup out again.

Latest local CI/contract validation: TextField guard **43/43**; docs contract 0 findings; links in 172 Markdown files; JavaScript probe syntax valid. The local live matrix remains **94/94** (Chrome/Edge × WASM/InteractiveServer), and Release build/tests remain **0 warnings/0 errors** and **70/70** from the prior full verification. Exact-head GitHub Actions for the one-step lifecycle correction must pass before the PR can be treated as ready for maintainer review.


## TextField #432 — Fluent placeholder role and rendered CSS regression — 2026-11-14

The selected Fluent Web Components 3.1.3 consumer mapping is now implemented in the TextField stylesheet: ordinary input/textarea placeholders use --bui-v3-text-placeholder with exact --colorNeutralForeground4 fallback; disabled placeholders reuse --bui-v3-text-disabled with --colorNeutralForegroundDisabled fallback. Placeholder remains supporting hint text, never the accessible name. The family Skill, canonical TextField docs and fail-closed source/API guard now record the same decision.

The demo includes a native placeholder on the disabled control. The real CDP probe reads the computed ::placeholder styles and compares them with the active Fluent source variables. The two new assertions passed locally in Chrome/WASM and Edge/WASM: **25/25 each (50/50 total)**. The new test guard is **48/48**, docs contract has **0 findings**, Markdown links checked in **172 files**, Node syntax check passes, Sass compiles, and both WebAssembly and InteractiveServer Debug host builds pass with **0 warnings / 0 errors**. The local refreshed InteractiveServer run is not claimed: the Development static-web-asset handler reported missing SSR host assets; exact-head GitHub CI must verify both Server cells. The prior Server evidence remains 24/24 each and predates the two new placeholder assertions.

No stable/v2 code, package or deployment changed. Penpot pages 17–20 remain DRAFT; the GitHub decision is recorded, but the Penpot plugin's write calls timed out and its comment was not confirmed. #432 remains In progress and PR #562 remains open/unmerged pending exact-head CI and maintainer review.


## TextField #432 — exact-head hosted Windows browser matrix completed — 2026-11-14

GitHub Actions exact head b7e4182af8be5d94e5a06aad66bc122dc71cbc6a completed all **8/8 workflows successfully**. Compatibility Browsers passed **12/12 jobs**, including the dedicated TextField cells: Chrome/WebAssembly **26/26**, Chrome/InteractiveServer **26/26**, Edge/WebAssembly **25/25**, Edge/InteractiveServer **25/25** (**102/102 aggregate**). All four pass both rendered pseudo-element assertions for normal `colorNeutralForeground4` placeholder and disabled `colorNeutralForegroundDisabled` placeholder. The jobs reported zero browser JS/console/HTTP failures and cleanup remaining=0. Interaction Source Contract passed **5/5**; Component Lab **4/4**, Release/Baseline, Census, Docs, Skills and Button Runtime also passed. Four dedicated TextField JSON/PNG sets are uploaded as artifacts in workflow run 43574692277; their artifact names and exact-host evidence are recorded in docs/v3/components/text-field.md.

The local refreshed InteractiveServer run had a Windows Development static-web-assets limitation; the hosted Windows results above supersede that local limitation for this commit. This does not represent physical OS Persian IME testing, Windows Contrast Themes acceptance, or spoken screen-reader acceptance. Penpot pages 17–20 remain DRAFT; the Penpot comment write timed out and was not confirmed. #432 remains In progress and PR #562 remains open/unmerged pending maintainer review and remaining native OS/AT/design acceptance. No stable/v2 merge, NuGet publication or deployment.

## TextField #432 — delegated design decision and source-token alignment — 2026-11-14

The user delegated TextField-specific design/token decisions while away from the workstation. The actual owned Penpot pages 17–20 were exported and visually reviewed, including the two page-19 placeholder studies. One comment thread per source page was created and verified. The boards retain their visible DRAFT markers; the comments record accepted design decisions for #432 only:
- Page 17: 28 Appearance × State specimens; Outline/Filled as primary Fluent Web Components appearances, other appearance columns as explicitly labelled React visual references / Bluent options.
- Page 18: native input/textarea anatomy, addons, sizing, RTL and validation-description composition.
- Page 19: keyboard order, native disabled vs readonly semantics, focus/error and 320px / 200–400% reflow requirements. Forced-colors remains a design specification only.
- Page 20: Web Components vs React reference boundary and composite-state precedence.

The pinned Fluent Web Components 3.1.3 source uses colorNeutralForeground4 for normal placeholder and colorNeutralForegroundDisabled for disabled placeholder. FG4/BG3 pairs remain 4.5423:1 Light and 6.4663:1 Dark. To avoid consuming a proposed, unmerged foundation alias, _text-field.scss now uses --colorNeutralForeground4 directly until #418 integration; disabled state reuses the shared --bui-v3-text-disabled role with exact source fallback. The task-specific decision and numeric contrast scope are in docs/v3/tokens/TEXTFIELD-PLACEHOLDER-DECISION.md and docs/v3/tokens/CONTRAST-AUDIT.md.

This does not approve the complete #418 token foundation. Native Windows Contrast Themes, filled-field boundary contrast against a real consumer host, physical Persian OS IME/caret/selection, and spoken screen-reader acceptance remain open. #432 remains In Progress; PR #562 remains open and targets bluent-v3. No stable/v2 merge, package publication, release or deployment.

## TextField #432 — native evidence completion and review handoff — 2026-11-14

The isolated v3/issue-432-textfield branch now contains genuine native Windows evidence alongside its hosted browser matrix:
- Exact-head hosted CI on 14b8357522dc81f991a2e028ebc8f4254179ec11: 8/8 workflows, 28/28 jobs; TextField browser cells 100/100 across Chrome/Edge × WebAssembly/InteractiveServer.
- Follow-up local Edge/InteractiveServer probe against the real Bluent SSR host and loaded component CSS: 26/26; no browser errors, 320px no-overflow reflow and SignalR HTTP 101.
- Native Windows High Contrast White + Edge: forced-colors active; actual CSS loaded (883 rules); field border CanvasText, disabled border/input GrayText, 2px focus underline Highlight; 22/22 named textboxes and native disabled/readonly states. System settings restored.
- Native Persian keyboard layout 0429:00000429: actual A/S/D key events produced شسی without Unicode injection. A key event replaced selection [1,2] in the normalization specimen, producing کشس and caret index 2. No composition events were generated by this direct layout; composition-based IME lifecycle is not claimed. Layout restored to English.
- Chromium accessibility tree: 22/22 named textboxes. Spoken Narrator output was not captured/listened to and remains unverified.

Evidence is under docs/v3/quality/evidence/BLUENT-TEXTFIELD-WINDOWS-*. The next evidence commit must receive fresh exact-head CI. Task-specific Penpot comments accept the component decisions; page DRAFT markers remain and #418 retains global token ownership. No v2/stable change, release, NuGet publication or deployment.
## TextField #432 — accepted and integrated — 2026-11-14

PR #562 was accepted by delegated technical review and squash-merged into bluent-v3 after exact task head 5d0aef5d7b15c7511b55570cf3090dab75dafcc7 passed 8/8 workflows and 28/28 checks. All four TextField browser cells passed (Chrome/Edge × WASM/InteractiveServer). Local Release build completed with zero warnings/errors, .NET tests 70/70, TextField contract tests 48/48, docs contract zero findings, and Markdown links checked in 174 files.

Native Windows High Contrast and direct Persian keyboard-layout input/caret restoration were verified; original Windows settings and English keyboard layout were restored. Composition-based OS IME lifecycle and spoken Narrator output remain unverified. Penpot pages 17–20 retain DRAFT labels, while task-specific design decisions were accepted under delegated review. #418 global token ownership remains separate. The current TextField has no public Appearance parameter; the Filled visual samples remain non-API references and host-boundary contrast is a future appearance follow-up. No stable Dev/main/v2 merge, NuGet publication, release or deployment occurred.


## 2026-11-10 #418 — downstream label contract and acceptance evidence reconciliation

The #418 token preview now has an explicit regression contract for the three shared Label consumer roles approved by the maintainer on #430. `text.primary`, visual-only `text.disabled`, and decorative `text.dangerAccessible` are asserted against their exact existing source CSS variables and semantic aliases across all 10 brands × Light/Dark. The test also asserts that no `component.label.*` token family is introduced. This records #430's consumer approval without promoting the aliases to released/public tokens.

The token README now leads with the actual Project #5 state (**In progress**) and current PR/evidence snapshot. The High Contrast / Reduced Motion design note now incorporates the 2026-11-01 real Windows 11 Desert Contrast Theme run and the separate 126/126 WASM + 126/126 Production InteractiveServer opt-in portal probes. It explicitly preserves the limitations: no spoken Narrator/NVDA acceptance, no public portal API acceptance, and the legacy/global Overlay reduced-motion compatibility question remains separate. The Link #431 approval is also distinguished from approval of #418 draft token values.

Local validation before this base sync: Label/contrast tests **12/12**; contrast audit **340 checks, zero issues**; foundation tests **12/12**; v3 docs tests **22/22**; docs contract **0 findings**; local Markdown links checked in **214 files**; both color and foundation preview generators passed `--check`; `git diff --check` passed. These focused checks are being rerun after the Label/Link base synchronization. No stable `Dev`, v2.x asset, NuGet package or deployment is changed.

The issue remains **In progress** in Project #5. PR #500 remains open and non-draft against `bluent-v3`. This update does not replace final maintainer approval of the complete public token vocabulary/values and Penpot page-45 semantics, nor waive remaining design/runtime/accessibility acceptance. Do not merge or mark #418 Done on this evidence alone.

## 2026-11-11 #418 — exact-head acceptance evidence complete; ready for maintainer review

The synchronized #418 branch now includes accepted #430 Label and #431 Link changes and is based on the current `bluent-v3` head. PR #500 head is merge commit `fe991e92cfe50f995d67e54fd0a857e2bb0035b9`; GitHub reports it open, non-draft and mergeable. All **11/11 exact-head workflows succeeded**, with zero failures and zero pending: Token Contract, Documentation Contract, Public Component Census, Local Package Boundary, Baseline Release/build/test/five-package validation, Button Focus, Button Runtime, Component Lab Pilot, Interaction Source Contract, Real Compatibility Browsers and Real Browser Lab.

The browser workflows completed every required cell: Chrome/Edge × WebAssembly/Published InteractiveServer; compatibility adds Label Info in Chrome/Edge × `en-US`/`fa-IR`; Popover interaction passes Chrome/Edge × WASM/Server. Artifacts are retained for the four Popover cells and eight compatibility/Label cells. The local synchronized-tree Release build is **0 warnings / 0 errors**, .NET tests **87/87**, and focused token/foundation/label/interaction/Popover contracts **12/12, 12/12, 13/13, 35/35, 5/5 and 26/26** respectively. Docs/Skills contracts report zero findings/errors; local Markdown links check 216 files.

Penpot page 45's main decision board (`d0bcea67-3af4-8071-8008-d8e4c3d426d0`) and per-brand Dark candidate board (`fce13529-02e2-80e4-8008-df6f76b3b4ac`) were freshly PNG-exported and visually inspected. The decision board still says REVIEW REQUIRED and the companion candidate board remains DRAFT. The source boards' names, statuses, values and shapes were not changed in this pass; a copy-only evidence refresh was not saved because the Penpot plugin tab suspended before the edit. Do not infer approval from the visual export.

The real GitHub Project #5 Status is advanced from **In progress** to **Review** because the PR, exact-head checks, demo/docs/skills, design references, parity evidence and known limitations are ready for maintainer acceptance. #418 is not Done: the maintainer must still approve the page-45 semantic choice and the complete public token vocabulary/roles/values, decide remaining foundation design parity and accessibility/runtime gates, then accept and merge PR #500 into `bluent-v3`. Candidate Dark values remain opt-in, not production. No stable `Dev`, 2.x assets, NuGet publication or deployment changed.


## #418 — TextField placeholder source role selected and regression added — 2026-11-14

Resolved the downstream #432 decision from the exact pinned Fluent Web Components 3.1.3 stylesheet and Bluent's existing semantic contract. Ordinary placeholder uses source role bluent.color.foreground4 / --colorNeutralForeground4 and shared semantic bluent.semantic.text.placeholder / --bui-v3-text-placeholder. Disabled placeholder reuses the existing bluent.semantic.text.disabled / --bui-v3-text-disabled role, sourced from --colorNeutralForegroundDisabled. No TextField-specific disabled alias or component alias is added; placeholder remains supplementary hint text, never the accessible name. FG3 is not selected because the pinned Web Components source uses FG4 and all measured Filled-darker BG3 pairs pass the normal-text threshold.

The preview schema/generator now contains **16 source + 17 semantic + 13 component = 46 logical tokens**. The generated semantic alias remains opt-in and excluded from published bundles. The deterministic contrast audit checks the actual BG3 pair for all 10 brands × Light/Dark: **20/20 pass, 0 below 4.5:1** (minimum Light **4.5423:1**, Dark **6.4663:1**). Total diagnostics are **360**: 300 existing source checks, 20 TextField Placeholder/BG3 checks and 40 Dark foreground candidates. The focused token contrast suite passes **13/13** and foundation suite **12/12**; generator --check and git diff --check pass.

The selected consumer mapping has been recorded in #418 and PR #500, and cross-referenced from #432 / PR #562. It resolves the FG4-vs-FG3 component decision only; the full #418 public vocabulary, remaining candidate values, Penpot decision board, and foundation acceptance are not inferred as approved. PR #500 remains open/unmerged; token preview stays outside release bundles. Penpot writes timed out and were not verified; page 45 remains REVIEW REQUIRED and TextField pages 17–20 remain DRAFT.


## #418 CI asset-sync correction — 2026-11-14

The first exact-head Token Contract run after the placeholder alias failed only at the existing demo-asset freshness step: src/Bluent.UI.Demo.Pages/wwwroot/v3/issue-418.opt-in.preview.css had not yet been regenerated from the four canonical preview sources. Ran scripts/quality/sync_v3_token_demo_asset.py; its subsequent --check passes. This file is demo-only/opt-in. The shipped Bluent.UI CSS and legacy variables remain untouched. Generator drift check passes, the FG4/BG3 audit still reports 360 checks / 20 placeholder pairs / zero below 4.5:1, and TextField placeholder contract tests remain 13/13.


## #418 CI Release-gate dependency remediation — 2026-11-14

The first #418 Release Gate exposed existing NU1903 for Microsoft.AspNetCore.WebUtilities 10.0.7 (GHSA-x33c-w48q-qrgc). This was the same existing #425 security finding already remediated on the isolated #432 task branch. To keep this v3 token PR buildable without suppressing the advisory, aligned the direct ASP.NET Core / Extensions package references in the same ten library/demo/sample project files to patched 10.0.15. Scope remains the isolated v3 task branch only; no stable/2.x release assets were touched. The exact #432 remediation diff is the source of this targeted consistency update. Full restore, warning-as-error Release build and solution tests must pass before treating this gate as closed.


## #418 Token Contract legacy inventory assertion updated — 2026-11-14

The exact-head Token Contract identified one remaining hard-coded inventory assertion in test_v3_approved_focus_host_token_bridge.py that still expected 15 source / 16 semantic entries. Updated it to 16 / 17 and added explicit source/semantic/CSS assertions for bluent.color.foreground4 and bluent.semantic.text.placeholder. This preserves the focus preview contract and proves the new TextField role is present without widening the public Button rule. Local Focus bridge tests pass **7/7**, TextField token contrast tests **13/13**, generator/sync checks pass, and the 360-case audit still reports all 20 Placeholder/BG3 pairs passing.


## #418 Release Gate security mutation tests aligned to patched dependency — 2026-11-14

The exact-head Evidence Policy job reported two stale negative-control assertions that expected the pre-remediation 10.0.14 reference in SSR and WASM DevServer projects. The product project references are now correctly pinned to patched 10.0.15, so updated the mutation tests to verify 10.0.15 is present and that deliberately downgrading to vulnerable 10.0.7 is rejected by the fail-closed contract. The release/security guard remains enabled; no NU1903 warning suppression was introduced. Local quality-gate suite passes **50/50**, including both downgrade mutation controls; docs contract is 0 findings and Markdown links checked in 217 files.


## #418 Penpot restored and Danger consumer boundary clarified — 2026-11-15

The source-owned `Bluent v3 Design System` Penpot file is connected again. The #418 Danger contrast comparison on page 30 was updated at observed revision 808: the approved text consumer is only Label's decorative required marker; Badge / Alert / Toast / Button Danger text remain unapproved; `semantic.status.danger` is limited to non-text indicators on the tested neutral surface. The board remains **DRAFT** and no design/API acceptance is claimed.

The schema and fail-closed review tests now record both Badge preview aliases as unapproved: `component.badge.dangerForeground` may only represent a non-text accent on its studied neutral surface, while `component.badge.dangerTextAccessible` cannot inherit Label's approval. No runtime consumer or production CSS is enabled by this change. #418 remains In progress; PR #500 remains open against `bluent-v3`; #433 remains Backlog.


## #418 D2/D5 Penpot evidence refreshed — 2026-11-15

The source-owned Penpot page 33 / D2 ownership board (`acf5f619-7d81-80da-8008-c5fec09d9837` / `acf5f619-7d81-80da-8008-c5fec0b7ec61`) was updated and exported at observed revision **809**. It remains **DRAFT**. The board now records D2 Chrome WASM 126/126 and published InteractiveServer 126/126; D5's latest runtime commit `cf008b6d` evidence is Chrome Debug WASM 1179/1179, published InteractiveServer 1178/1178 and focused NUnit 45/45. Earlier D5 176/176 and 190/190 proof packs are labeled historical. Native spoken AT, current Safari/Firefox, third-party popup arbitration, route/unmount/iframe edge coverage and final public API/design approval remain open.

These updates are traceability corrections only; they do not promote the D2/D5 board from DRAFT or approve public APIs. #418 remains In progress; PR #500 is open against `bluent-v3`; #433 remains Backlog.


## #418 semantic decision board aligned — 2026-11-15

Penpot page 45 / semantic contrast decision board (`d0bcea67-3af4-8071-8008-d8e442b90ed1` / `d0bcea67-3af4-8071-8008-d8e4c3d426d0`) was exported and visually rechecked at observed revision **810**. Its Danger caveat now matches the page-30 comparison: `text.dangerAccessible` is Label's decorative required-marker-only role; `status.danger` is non-text-only on the tested neutral surface; Badge / Alert / Toast / Button Danger text remain unapproved. The board remains **DRAFT / REVIEW REQUIRED**; dark per-brand candidates and public production alias policy remain open.


## #418 public token vocabulary proposal prepared — 2026-11-15

Created `docs/v3/tokens/PUBLIC-TOKEN-VOCABULARY-PROPOSAL.md` from the current 16 source / 17 semantic / 13 component preview schema. Recommendation: public `bluent.color.*` reusable globals plus individually approved `bluent.semantic.*`; keep context-specific `bluent.source.*` and component-private `bluent.component.*` internal. It includes two alternatives, CSS alias scope/publication rules and compatibility/versioning proposals. The schema and fail-closed test mark this as **proposal pending maintainer decision**, not approval. No token naming, production alias, package or runtime behavior was changed.

## #418 Firefox InteractiveServer D2/D5 regression lane added — 2026-11-15

Added a separate, read-only CI workflow at .github/workflows/v3-firefox-portal-lab.yml and a Playwright Firefox probe at scripts/quality/probe_v3_firefox_portal.mjs. It starts the actual Published ASP.NET Core 10 InteractiveServer demo and exercises the existing /v3/interactive-portal-lab page: detached/nested Popover owner inheritance and live updates, concurrent immutable Dialog snapshots, modal-owned Popover interactivity, Escape dismissal ordering, nested modal focus restoration, and route-local Dialog teardown. The new lane is isolated from the existing Chrome/Edge CDP matrix and emits a Playwright trace plus failure screenshot/server log artifacts.

Local checks passed: Node syntax, YAML parse, Release dotnet publish for the SSR host, and git diff --check. Firefox itself is not installed on Dev01, so the browser probe has not been run locally; its first real Firefox result is pending the new GitHub Actions lane. This is regression infrastructure, not native assistive-technology, Windows Contrast Themes, Safari/WebKit, public API, or design acceptance. No Bluent runtime component, public API, shipped CSS, NuGet, or deployment changed. #418 remains In progress, PR #500 remains open against bluent-v3, and #433 remains Backlog.

Firefox lane follow-up: the first CI attempt stopped before browser execution because the PowerShell step wrote bare paths to GITHUB_ENV rather than NAME=VALUE entries. The workflow now writes named variables via Add-Content; the YAML parse and guard against the old malformed form pass locally. A fresh Firefox execution is required before claiming browser coverage.

The first real Firefox attempt passed the D2 owner setup and live propagation checks, then failed on a probe-only assumption: it expected a second trigger click to dismiss a KeepSurface Popover. Existing source and Chromium regression evidence establish outside-click dismissal as the intended behavior. The probe now clicks the static page heading outside the Popover; no component behavior was changed.

The second Firefox attempt passed the corrected outside-click dismissal for the outer Popover and the nested Word Light/LTR ownership assertions, then found the same test-only trigger-toggle assumption on the nested KeepSurface Popover. The nested case now uses the same outside-click dismissal contract; no product code changed.

## Exact-head verification summary — 2026-11-15 (commit 54285d38)

GitHub Actions finished all 12 workflows for exact head 54285d38ba1a8479e3041b40b107ebe8e03ed1a8: 11 workflows succeeded; 1 workflow failed on an out-of-scope #486 native-zoom condition.

Successful workflows:
- Token Contract and Documentation Contract
- Local Package Boundary and Public Component Census
- Baseline Quality Gate (Release build, full Solution tests, consumer examples and published-host Chrome/Edge verification)
- Button Focus Design Contract and Button Runtime Contract
- Firefox Portal Lab: 32/32 assertions on real Published InteractiveServer / Firefox 159
- Real Component Lab: 4/4 Chrome/Edge × Server/WebAssembly cells
- Interaction Source Contract: compile plus 4/4 real Popover Chrome/Edge × Server/WebAssembly cells
- Real Browser Lab: 4/4 Chrome/Edge × Server/WebAssembly cells

The single failed workflow is Real Compatibility Browsers. 11/12 cells succeeded; the only failure is Chrome/WebAssembly's separate native Chromium per-site zoom test at 400%. Its artifact records viewport 316 CSS px, document scrollWidth 320px (4px overflow), and a 300px intrinsic Chart.js CANVAS at x=20.637px / right=320.637px. The same run passes at 200% with zero overflow; all other 400% zoom interactions pass (label pointer/focus, Tab/focus-visible, Enter callback, root font 16px and PNG capture). The native zoom helper waits for Blazor hydration and then 1.8s + 0.6s stable measurement (plus another 1.2s if scrollWidth changes); in this WebAssembly run the 4px overflow persisted. This is recorded on Issue #486 as a new Chart.js / native zoom finding; no Chart/CSS workaround or product change was made in #418. Artifact: https://github.com/vrassouli/Bluent/actions/runs/43715759701/artifacts/14162437698

Firefox artifact: https://github.com/vrassouli/Bluent/actions/runs/43715759724/artifacts/14162737020

Real Browser Lab's Edge/Server cell passed overall; its transparent Focus host CSS audit and independent fresh-browser forced-colors step were skipped, so those two scopes are not certified there. Firefox Published InteractiveServer success likewise does not certify native spoken AT, Windows Contrast Themes/forced-colors, or Safari/WebKit.

PR #500 remains OPEN against bluent-v3 with no independent APPROVED review. #418 remains In progress; #433 remains Backlog. Public token vocabulary/alias policy, final Dark semantic mappings, public Focus host and D2/D5 API decisions, Penpot review states, native accessibility and remaining lifecycle/third-party portal arbitration gates remain open. No runtime component, public API, shipped CSS, NuGet, production build/publish or stable branch was changed by this verification work.

#### Real Browser Lab cleanup hardening — 2026-11-15

The docs-only HEAD 993dbd84 CI rerun reported a Chrome/WASM Real Browser Lab failure during the temporary browser-profile cleanup, after the transparent Focus2 computed-CSS audit had already collected all 84/84 samples successfully (minimum source contrast 8.511; zero samples below 3). The cleanup helper's WMI verification command had only a 19-second timeout and discarded stderr/exit details in its JSON error record. It now allows 45 seconds and preserves exitCode, signal and stderr so a future runner failure is diagnosable.

Local Dev01 rerun with installed Chrome: 84/84, min contrast 8.511, zero below 3, cleanup verified as remaining=0, errors empty. This is computed CSS research evidence only, not raster-pixel, native OS, AT or WCAG certification. No runtime CSS/component/API changed; the exact-head GitHub Windows runner rerun is still required.

## Final verification — 2026-11-15, exact head 88d37a25

GitHub Actions completed 12/12 workflows successfully on 88d37a252fde704c7401b83e1814056dff3446c0.

- Firefox Portal Lab: 32/32 assertions on Firefox 159 / real Published InteractiveServer; covers D2 detached + nested owner cascade (Excel/Dark/RTL vs Word/Light/LTR), live owner updates, concurrent immutable Dialog snapshots, D5 modal-owned Popover with inert/aria-hidden background, Escape ordering, nested Dialog focus restoration and route teardown; zero uncaught browser page errors. Run 43717665687.
- Real Component Lab: 4/4 Chrome/Edge × Server/WebAssembly.
- Interaction Source Contract: compile plus 4/4 real Popover Chrome/Edge × Server/WebAssembly.
- Real Compatibility Browsers: 12/12 jobs/cells successful, including Chrome/Edge site zoom and TextField/Label Info coverage. On this run Chrome/WASM zoom was 13/13 at both 200% and 400%, with 0px overflow; the earlier 4px Chart.js canvas overflow was not reproduced, so #486 retains both observations as intermittent evidence rather than a claimed fix.
- Real Browser Lab: 4/4 Chrome/Edge × Server/WebAssembly. On both WASM cells the real installed browser focus-host audit passed 84/84 computed CSS samples (minimum source contrast 8.511, zero samples below 3), the owned-browser cleanup verified remaining=0 with no errors, the fail-closed diagnostics and CDP interaction steps passed, and the independent fresh-browser forced-colors step passed. The Chrome/WASM and Edge/WASM deep interaction suites each reported 1179 passed / 0 failed.
- Both Server cells completed their CDP/diagnostic interaction steps successfully, but their transparent Focus host CSS audit and independent fresh-browser forced-colors steps were explicitly skipped. Do not infer native contrast or forced-colors coverage for Server from the successful overall job.
- Baseline Quality Gate, Release build with warnings as errors, full solution tests, five-package inspect (no publishing), package boundary, compiled CLR export baseline, Button Runtime, Button Focus, Token, Documentation and Public Component Census all succeeded. Button runtime unit tests: 113/113; published-host button matrix: 208/208.

The cleanup hardening from this task is confirmed by Windows CI, not just local Dev01: Chrome and Edge WASM both report ALPHA_CHROMIUM_CDP 84/84, cleanup remaining=0, errors empty. This is real computed-CSS/browser evidence, not native OS Contrast Themes, raster equivalence, spoken assistive technology or a general WCAG certification.

The preceding provisional note that GitHub confirmation was pending is superseded by this final result. Product runtime/API/shipped CSS were not changed; no NuGet package was published and no stable/2.x branch was touched. #418 remains In progress, #433 Backlog, PR #500 remains OPEN against bluent-v3 with no independent APPROVED review or merge. The public token vocabulary/production alias policy, Dark semantic values, public Focus host/D2/D5 API choices, Penpot DRAFT/REVIEW REQUIRED states, native AT, Safari/WebKit, and third-party/lifecycle arbitration gates remain open.

## Final verification — 2026-11-15, exact head 88d37a25

GitHub Actions completed 12/12 workflows successfully on commit 88d37a252fde704c7401b83e1814056dff3446c0.

- Firefox Portal Lab: 32/32 assertions on Firefox 159 and the real Published InteractiveServer host. Coverage includes D2 detached and nested owner cascade (Excel/Dark/RTL versus Word/Light/LTR), live owner updates, concurrent immutable Dialog snapshots, D5 modal-owned Popover with inert and aria-hidden background, Escape ordering, nested Dialog focus restoration and route teardown. No uncaught page errors.
- Real Component Lab: 4/4 Chrome/Edge by Server/WebAssembly.
- Interaction Source Contract: source and consumer compile plus 4/4 real Popover Chrome/Edge by Server/WebAssembly.
- Real Compatibility Browsers: 12/12 jobs/cells successful, including Chrome/Edge site zoom and TextField/Label Info coverage. Chrome/WASM zoom was 13/13 at both 200% and 400%, with 0px overflow on this run. The earlier 4px Chart.js canvas overflow was not reproduced, so #486 retains both observations as intermittent evidence rather than a claimed fix.
- Real Browser Lab: 4/4 Chrome/Edge by Server/WebAssembly. On both WASM cells, the real installed browser focus-host audit passed 84/84 computed CSS samples (minimum source contrast 8.511, zero samples below 3), owned-browser cleanup verified remaining=0 with no errors, fail-closed diagnostics and CDP interactions passed, and the independent fresh-browser forced-colors step passed. Each WASM deep interaction suite reported 1179 passed and 0 failed.
- Both Server cells completed their CDP and diagnostic interaction steps successfully, but their transparent Focus host CSS audit and independent fresh-browser forced-colors steps were explicitly skipped. Do not infer native contrast or forced-colors coverage for Server from the successful overall job.
- Baseline Quality Gate, Release build with warnings as errors, full Solution tests, five-package inspect without publishing, package boundary, compiled CLR export baseline, Button Runtime, Button Focus, Token, Documentation and Public Component Census all succeeded. Button runtime unit tests: 113/113; published-host Button matrix: 208/208.

The cleanup hardening from this task is confirmed by Windows CI, not just local Dev01: Chrome and Edge WASM both report ALPHA_CHROMIUM_CDP 84/84, cleanup remaining=0 and errors empty. This is real computed-CSS/browser evidence, not native OS Contrast Themes, raster equivalence, spoken assistive technology or general WCAG certification.

This final result supersedes the earlier provisional note that GitHub confirmation was pending. Product runtime/API/shipped CSS were not changed; no NuGet package was published and no stable/2.x branch was touched. #418 remains In progress, #433 remains Backlog, PR #500 remains OPEN against bluent-v3 with no independent APPROVED review or merge. Public token vocabulary/production alias policy, Dark semantic values, public Focus host/D2/D5 API choices, Penpot DRAFT/REVIEW REQUIRED states, native AT, Safari/WebKit, and third-party/lifecycle arbitration gates remain open.

## Penpot vocabulary decision board added — 2026-11-15

Added an editable three-option Public Token Vocabulary / CSS Alias decision board to the source-owned Penpot file Bluent v3 Design System:
- Page 52: 388782f1-b766-8073-8008-f3299e62827a
- Board: 388782f1-b766-8073-8008-f3299e849141
- File revision after save: 812

The page compares A (all layers public), B (global palette + approved semantic only, recommended), and C (semantic only), and visualizes the proposed stable --bui-v3-* serialization rule. It explicitly shows DRAFT / MAINTAINER DECISION REQUIRED and separate acceptance gates. The PNG export was inspected after fixing the board coordinate offset. This adds design traceability; it does not approve Option B, any public aliases, or production CSS. Existing page 45 remains DRAFT / REVIEW REQUIRED; page 33 and D5 boards remain DRAFT.

## Focus host public-contract proposal and Penpot board — 2026-11-15

Added docs/v3/tokens/FOCUS-HOST-PUBLIC-CONTRACT-PROPOSAL.md and a native editable Penpot comparison:
- Page 53: 388782f1-b766-8073-8008-f32b0b243fc9
- Board: 388782f1-b766-8073-8008-f32b0b39e88b
- Penpot file revision observed: 815

The accepted visual ring and the accepted opaque 10-brand × Light/Dark × five-host mapping are preserved; the open question is the consumer contract only. The board/document compare explicit same-host attributes (recommended proposal), a new scoped wrapper component, and no custom-host declaration. Unsupported alpha/image/gradient/nested hosts remain out of scope. Unknown host fallback explicitly preserves existing visible keyboard focus behavior but makes no v3 host contrast guarantee. Both the doc and board are DRAFT; no public API, attribute or production CSS was approved.

## D2/D5 public Portal and Dialog API decision board — 2026-11-15

Created and visually inspected a native editable Penpot board in the source-owned Bluent v3 Design System file:
- Page 54: 388782f1-b766-8073-8008-f32c913ab071
- Board: 388782f1-b766-8073-8008-f32c9154ed0d
- File revision observed: 815

The board separates owner lifecycle (Popover live cascade vs service Dialog immutable ShowAsync snapshot) from D5 modal accessibility. It compares reuse of the existing Dialog configuration builder, typed scope/accessibility options, and a scoped launcher component. It explicitly exposes current prototype gaps: unique OwnerId is described in the design proposal but absent from PortalThemeScope; simultaneous scoped brand CSS needs its own crosswalk; no-scope calls retain legacy behavior; native AT/OS and WebKit/lifecycle arbitration remain open. The board is DRAFT / PUBLIC API / ACCESSIBILITY CONTRACT REQUIRED. No public API was approved or runtime changed.

## Dark semantic foreground exact-value matrix added — 2026-11-15

Created a native editable Penpot page 55 for the 40 Dark Action/Link candidates:
- Page: 388782f1-b766-8073-8008-f32e8223fd29
- Board: 388782f1-b766-8073-8008-f32e823c8580
- Penpot revision after layout correction: 817

The board contains all ten brands × four source-derived roles, candidate hex, individual contrast ratio and minimum; all cells are labelled PASS only for the numerical 4.6:1 preview target. The final footer is visible after a board-height correction. State remains DRAFT / exact values not approved.

Added docs/v3/tokens/DARK-SEMANTIC-FOREGROUND-PROPOSAL.md, which records source mappings, exact 40-value table, 48-step white-mix algorithm, source contrast gaps and evidence limitations. It explicitly preserves the already approved brand-preserving direction while keeping exact values and token names in review. No schema, preview CSS, runtime or production token values changed.

## Dark semantic foreground exact-value matrix added — 2026-11-15

Created a native editable Penpot page 55 for the 40 Dark Action/Link candidates:
- Page: 388782f1-b766-8073-8008-f32e8223fd29
- Board: 388782f1-b766-8073-8008-f32e823c8580
- Penpot revision after layout correction: 817

The board contains all ten brands × four source-derived roles, candidate hex, individual contrast ratio and minimum; all cells are labelled PASS only for the numerical 4.6:1 preview target. The final footer is visible after a board-height correction. State remains DRAFT / exact values not approved.

Added docs/v3/tokens/DARK-SEMANTIC-FOREGROUND-PROPOSAL.md, which records source mappings, exact 40-value table, 48-step white-mix algorithm, source contrast gaps and evidence limitations. It explicitly preserves the already approved brand-preserving direction while keeping exact values and token names in review. No schema, preview CSS, runtime or production token values changed.

**#433 NumericField — Done:** PR #563 was accepted and squash-merged into bluent-v3 on 2026-11-16 from v3/issue-433-numeric-field. Final Release solution build: 0 warnings/errors; full .NET tests 97/97; focused NumericField pipeline tests 27/27; NumericField contract mutation tests 14/14; docs contract 0 findings; Skills contract 0 errors; TextField regression contract passed; public inventory 20/20; Markdown links checked in 176 files. Post-fix Chrome/Edge × WebAssembly/InteractiveServer browser matrix: 160/160 (40 per cell, zero runtime signals), with machine-readable evidence retained. Exact-head GitHub Actions passed all 8 workflows and every job. Native Windows High Contrast, Persian OS keyboard-layout event/caret, component unmount, truthful ARIA and UIA OnFocus/OnBlur callbacks are documented. Spoken Narrator/NVDA output and physical/composition-based OS IME input remain explicit unclaimed follow-up boundaries. Six ENGINEERING BASELINE boards were accepted for #433; the Theme board remains DRAFT under #418, which stays In progress. No stable 2.x/Dev/main source, NuGet package, release or deployment changed.
## #418 nested modal keyboard hand-off fix — 2026-11-17

A visible topmost modal now owns the keyboard barrier before its asynchronous JS registry registration completes. Escape and Tab are canceled while that modal is unregistered or closing, rather than falling back to a registered parent. The Published InteractiveServer browser probe now includes a deterministic unregistered-topmost-modal regression.

Exact PR worktree on Windows 11 Pro / .NET 10: Release build with warnings as errors — 0 warnings / 0 errors; solution tests 140/140; #418 review contract 15/15; additive API ledger 8/8; Firefox 35/35 and WebKit 35/35 D2/D5 assertions. The regression explicitly verifies that a pending topmost modal cannot redirect Tab into its parent.

This closes the identified modal keyboard ownership race in the opt-in prototype only. Native Narrator/NVDA/VoiceOver speech, native Windows Contrast Themes coverage for the Dialog/Popover hosts, Safari.app, OS IME, and final Penpot/public API acceptance remain open. No stable branch, production CSS, NuGet package or release was changed.

## RadioGroup #436 — completed (2026-11-19)

Issue #436 is **Done** in GitHub Project #5; [Issue #436](https://github.com/vrassouli/Bluent/issues/436) is closed. [PR #566](https://github.com/vrassouli/Bluent/pull/566) squash-merged into **bluent-v3 only** at d23c17893e70efc0a1d2da95fec2c2f785e06770. The public typed RadioGroup<TValue> / Radio<TValue> API and inherited InputBase<TValue?> binding remain unchanged. The implementation renders native fieldset/legend grouping, explicit group-name precedence (unmatched name → InputBase.NameAttributeValue → generated Id), real option values, EditContext validation lifecycle, and separate associated indicator/text labels. Component-owned native attributes are protected while native keyboard/focus stays browser-owned.

Validation at exact task head 696eec013234881acc8f5ee5a68d2e07647a4247: full .NET solution tests **133/133**; Bluent.UI, WASM demo and published InteractiveServer builds **0 warnings / 0 errors**; RadioGroup renderer tests **9/9**, source contract **19/19**, Component Lab acceptance **8/8**, Switch regressions **18/18**. RadioGroup Chrome/Edge × WebAssembly/published InteractiveServer matrix **26/26 per cell (104/104 total)** with zero runtime signals. Hosted exact-head RadioGroup source/evidence contract and all four RadioGroup browser jobs passed. Hosted Component Lab matrix passed 4/4; baseline Release/build/test, Docs and Skill gates passed. All three owned Penpot Page 59 boards were inspected against source/runtime evidence, corrected, exported and visibly marked **AI REVIEWED** under the user's explicit delegation; this is AI technical review, not human sign-off.

Native Windows 11 Pro build 28000 High Contrast White and Windows UI Automation smoke checks are retained; original OS flags (126) were restored. Narrator was launched, but spoken output could not be independently audited; Narrator/NVDA/VoiceOver spoken output is not certified. Verified browser viewports are 320px and 1280px; 390px/768px/1440px remain design targets. #418 still owns global token vocabulary and #421's wider 66-family ledger remains independent.

The broad exact-head compatibility workflow had one unrelated Button #428 menu/Tab focus-restoration failure; no Button code was changed in #436. No stable Dev/main/2.x source, assets, packages, releases or deployments were changed.

## SelectField #437 — typed native select implementation checkpoint — 2026-11-19

Issue #437 remains In progress on the isolated branch v3/issue-437-selectfield; Draft PR #568 targets bluent-v3. The component keeps the native HTML select and the existing direct ChildContent contract. Runtime-tested array values now include string[], int[], bool[], bool?[] and decimal[]; nullable empty option values map to null, lowercase booleans round-trip, and decimal values use CultureInfo.CurrentCulture. Both scalar and array bindings honor inherited BindValueEvent. No public parameter or #418 draft alias was added.

Runnable surfaces: /components/select-fields and published InteractiveServer fixture /compatibility/select-fields-server. Local evidence: Release solution build 0 warnings/0 errors; full .NET tests 145/145; focused SelectField HtmlRenderer 12/12; Chrome/Edge × WebAssembly/InteractiveServer 23 assertions per cell (92/92); extra Chrome/InteractiveServer de-DE 23/23 and fa-IR 23/23; combined real-browser evidence 138/138 across six sessions. SelectField contract tests 23/23; Component Lab source acceptance 12/12; RadioGroup contract 19/19; TextField contract 51/51. Documentation, Skill-routing and Markdown link validation passed (184 Markdown files).

Latest-head hosted CI for `fd45f8dccaef3ad26291945052d3e7fecb7cff93` completed browser workflow [#193](https://github.com/vrassouli/Bluent/actions/runs/44685765230) with **32/32 jobs successful and zero failures**. All 7/7 SelectField jobs passed: source/evidence 0 findings; Chrome/Edge × WebAssembly/InteractiveServer 23/23 per cell (92/92); Chrome/InteractiveServer `de-DE` and `fa-IR` 23/23 each (46/46). Hosted SelectField total: 138/138 across six sessions; all six browser artifacts were uploaded. Baseline Quality, Docs, Skills, Public Census, Component Lab (4/4) and Interaction Source (5/5) also passed. The separate Button Runtime workflow [#183](https://github.com/vrassouli/Bluent/actions/runs/44685765433) failed its four Tab/menu-dismissal focus-transfer browser cells; Button solution tests passed 145/145. This is unrelated to #437.

Native Windows High Contrast White was exercised on Dev01 with Win32 High Contrast enabled. The page reported `forced-colors: active` and `prefers-contrast: more`; SelectField foreground/background/border matched Windows CanvasText/Field colors, native popup selection matched Highlight/HighlightText, and Windows UI Automation exposed the single combobox, multiple listbox, selected options, disabled state and validation select. Tab traversal from the demo link to Department to Priority was observed. The original High Contrast White state (flags 126, disabled) was restored and verified. Evidence: [BLUENT-SELECTFIELD-WINDOWS-HIGH-CONTRAST.json](../docs/v3/quality/evidence/BLUENT-SELECTFIELD-WINDOWS-HIGH-CONTRAST.json). A separate published Edge/InteractiveServer keyboard test verified `select-department` as focused after Tab and preserved a visible focus underline screenshot in the standard Windows theme ([JSON](../docs/v3/quality/evidence/BLUENT-SELECTFIELD-WINDOWS-FOCUS-EDGE.json), [PNG](../docs/v3/quality/evidence/BLUENT-SELECTFIELD-WINDOWS-FOCUS-EDGE.png)). Focus-visible under active High Contrast/forced-colors and spoken Narrator/NVDA/VoiceOver output remain unverified.

Owned Penpot Page 60 contains three editable SelectField boards, all DRAFT / REVIEW REQUIRED; this checkpoint does not claim maintainer design approval. #418 retains global token ownership. M25 migration guidance, canonical component reference, design/API record, task Skill and Unreleased changelog entry are maintained. No stable 2.x source, package, release or deployment changed.


## SelectField #437 — latest native Windows evidence and local validation — 2026-11-20

Issue [#437](https://github.com/vrassouli/Bluent/issues/437) remains In progress on branch v3/issue-437-selectfield; [Draft PR #568](https://github.com/vrassouli/Bluent/pull/568) targets bluent-v3. The Fluent 2 React / Fluent Web Components crosswalk is recorded in the canonical SelectField reference and design/API decision record.

A native Windows High Contrast White follow-up was completed on Dev01 using the actual Win32 SystemParametersInfoW High Contrast API. High Contrast was enabled before the dedicated Edge profile loaded the published InteractiveServer SelectField route. A real Tab from the demo-source link moved focus to Department; Windows UI Automation reported select-department as focused=true, and [BLUENT-SELECTFIELD-WINDOWS-HIGH-CONTRAST-FOCUS-EDGE.png](../docs/v3/quality/evidence/BLUENT-SELECTFIELD-WINDOWS-HIGH-CONTRAST-FOCUS-EDGE.png) captures the visible orange focus outline. The evidence JSON records the action, focus state, original flags 126 and successful restoration. After the test, Windows High Contrast was verified disabled with flags 126; the temporary host was stopped, port 5217 had no listener and the temporary Edge test tab was closed. The screenshot establishes visible-focus presence, not a separately sampled numeric contrast ratio. No spoken Narrator/NVDA/VoiceOver output was audited.

Dev01 local verification on the updated task branch: SelectField source/evidence contract **0 findings**; Python contract regressions **28/28**; Docs contract **0 findings**; Skill routing contract **0 errors**; Markdown links checked in **184 files**; git diff --check passed. Release solution build with warnings as errors: **0 warnings / 0 errors**; full .NET solution tests: **145/145**.

Latest hosted implementation baseline 23278778c088dcf5169758fa4560afc7ef377356 passed all six SelectField browser sessions (**138/138**) and its source/evidence, docs, skills, baseline build/tests, public census and Component Lab jobs. The general compatibility workflow also recorded an unrelated Edge/WebAssembly browser-zoom failure associated with the known Chart.js initial-canvas/viewport case tracked under [#486](https://github.com/vrassouli/Bluent/issues/486); no #486 or shared browser-runner code was changed in #437. Exact-head CI for the following evidence/QA commit is required before PR review.

The three SelectField Penpot Page 60 boards remain DRAFT / REVIEW REQUIRED; engineering parity review comments are now recorded on each board, and maintainer acceptance is the remaining design gate. NVDA 2026.3 Speech Viewer provides scoped spoken evidence for scalar and multiple accessible names/help plus selected-option positions; validation-error speech remains unverified and Narrator/VoiceOver are not covered. PR #568 and Issue #437 move to Review when the final evidence commit has green exact-head CI. Done still requires review acceptance and merge into bluent-v3. Stable Dev/2.x, packages and deployments remain untouched.

## SelectField #437 — design accepted / final merge gate — 2026-11-20

Following the maintainer's explicit instruction to finish #437, the three editable Penpot Page 60 SelectField boards (anatomy/states, scalar vs multiple, themes/RTL/accessibility) were inspected against the implementation and retained runtime evidence. The maintainer-delegated design decision is recorded in each existing Penpot parity thread; those threads are resolved and all three boards now show **DESIGN APPROVED**. The decision is limited to SelectField #437; it does not approve #418 global token vocabulary.

Exact implementation head 0a0644f825ff7f3c04818ce197bdde0f0f5595fd passed all eight hosted workflows. Real Compatibility Browsers [run #44707920729](https://github.com/vrassouli/Bluent/actions/runs/44707920729), attempt 2, passed 32/32 jobs; all seven SelectField-specific jobs passed, including Chrome/Edge × WebAssembly/InteractiveServer and de-DE/fa-IR, with 138/138 assertions across six browser sessions. Local Release build is 0 warnings/errors, full .NET tests 145/145, HtmlRenderer 12/12, SelectField contract 32/32, docs 22/22, and Skills 6/6.

Native Windows High Contrast focus and scoped NVDA 2026.3 Speech Viewer evidence remain recorded. Numeric contrast measurement, validation-error speech, Narrator and VoiceOver are still unverified; no exhaustive AT/WCAG certification is claimed.

[PR #568](https://github.com/vrassouli/Bluent/pull/568) is ready for squash merge into bluent-v3. The task branch remains unmerged pending the final documentation/Skill commit and exact-head CI. No stable Dev/2.x source, NuGet package, release or deployment changed.

## 2026-11-24 #418 — native Windows Dialog/Popover UI Automation evidence

A standalone probe launched the published Release InteractiveServer fixture at /v3/interactive-portal-lab in a private Edge profile on Windows 11 Pro build 28000 / Microsoft Edge 158.0.4370.33. It enabled the actual native High Contrast White scheme through SystemParametersInfoW, observed forced-colors: active and prefers-contrast: more, and restored the original flags 126 / disabled / High Contrast White exactly from test flags 127. The isolated Edge profile was cleaned with zero owned processes remaining.

Windows UI Automation exposed the live opt-in Dialog as a named Window (v3 keyboard modal), its title as Text and its Close modal action as an invokable Button. Synthetic OS-level Tab moved focus to Close modal; Shift+Tab moved focus to Last focusable; Escape closed the Dialog and returned focus to the original trigger. For the service-hosted Popover, UIA exposed its named content as Group and Text and the trigger as a named Button. The Popover surface still lacks an explicit role and its trigger lacks aria-haspopup. Its measured computed background was opaque rgb(255, 250, 239) during this run; the earlier 2026-11-23 observation of a transparent surface node is retained as separate historical evidence, not overwritten.

Evidence files:
- docs/v3/quality/evidence/BLUENT-ISSUE418-DIALOG-POPOVER-WINDOWS-UIA-2026-11-24.md
- docs/v3/quality/evidence/BLUENT-ISSUE418-DIALOG-POPOVER-WINDOWS-UIA-2026-11-24.json
- DIALOG and POPOVER PNG captures with byte length and SHA-256 pinned in the JSON manifest
- scripts/quality/probe_v3_issue418_native_uia.mjs plus the native PowerShell High Contrast and UIA helpers

The new fail-closed UIA evidence suite passes 12/12; the existing native High Contrast guard passes 7/7 and the #418 review contract 22/22. Docs contract reports 0 findings, Markdown links are checked in 244 files, and git diff --check passes. The synthetic key events were not physical hardware input; Narrator was not launched and no spoken Narrator/NVDA/VoiceOver output was captured. Screenshots are raw/unreviewed, only High Contrast White was tested, and no API, token allow-list or design approval is inferred.

Canonical Penpot connection is available again in the current session, but page 45 / page 55 are still DRAFT and no design status was changed. The semantic-token allow-list and public aliases, Focus/Portal/Dialog API, physical keyboard, comprehensive native schemes/assistive technology, native Safari and Persian composition/caret acceptance remain open. #418 remains In progress and PR #500 remains open/unmerged.


## 2026-11-25 live update — Issue #418

Current branch `v3/issue-418-design-tokens`; latest verified synchronized head `8af943609491ce1e8683c5a2ef042dc8b291833a`. PR [#500](https://github.com/vrassouli/Bluent/pull/500) remains OPEN/unmerged against `bluent-v3`, merge state CLEAN, without a formal approving review. Exact-head hosted CI is green: **13/13 workflows, 56/56 PR checks**. Issue #418 remains **In progress** and DateField #438 remains **Backlog**.

The new [#418 maintainer decision packet](../docs/v3/tokens/ISSUE418-MAINTAINER-DECISION-PACKET-2026-11-25.md) is the current index for selected delegated directions versus approvals still required. It does not promote preview aliases, change runtime/API/CSS, or authorize a merge/release. Remaining decisions include the individual semantic public allow-list, exact Dark values, Focus/Portal/Dialog signatures, explicit Popover surface role/name contract, Penpot review and native accessibility/platform evidence. See also the [latest acceptance checkpoint](../docs/v3/tokens/ISSUE418-ACCEPTANCE-CHECKPOINT-2026-11-24.md).

No stable `Dev`/`main` or 2.x changes, package publication, release or deployment. Do not change Project #5 status or merge PR #500 until the documented acceptance gates and independent review are complete.


## 2026-11-25 #418 implementation continuation

Branch `v3/issue-418-design-tokens`; PR #500 remains open against `bluent-v3`. The branch contains additive Dialog/Popover accessibility corrections, an opt-in D1 public token bridge (9 color + 3 narrow text aliases), and D3 same-painted-host focus metadata CSS. D2's 40 Dark Action/Link candidates remain preview-only. See `docs/v3/tokens/ISSUE418-IMPLEMENTATION-CONTRACT-2026-11-25.md` for the actual branch contract.

Local evidence: #418 contract suites 37/37; Dialog/Popover HtmlRenderer 19/19; token preview generator check passed; contrast audit 360 cases / 0 issues; v3 docs contract 0 findings; Markdown links 250 files; Skill contract 6 files / 0 errors. A focused Release test rebuilds Bluent.UI and the browser-free tests. Full solution Release build/test passed locally (0 warnings/errors; 197/197); exact-head hosted CI must pass for the latest commit before merge.

Open acceptance is deliberately not represented as complete: Penpot pages 45/53/54/55 are still DRAFT / REVIEW REQUIRED; real-browser accessibility-tree ID resolution for Popover, consumer-owned keyboard behavior, native spoken AT, physical keyboard, user-defined Windows Contrast Themes, Safari and Persian IME/caret acceptance remain open. Issue #438 remains Backlog. No merge, Project #5 promotion, NuGet publish, release or deployment is authorized by this work.

## Slider #442 — implementation checkpoint — 2026-11-29

Issue [#442](https://github.com/vrassouli/Bluent/issues/442) is implemented on isolated task branch v3/issue-442-slider, with bluent-v3 as the only PR base. The current source head before the acceptance-evidence update was ea4184ea8328c9cd61732c6047677af215651082. The source implementation, dedicated WASM/production-published InteractiveServer showcase, focused HtmlRenderer tests and canonical docs/design contract/task Skill are in place. Focused renderer tests: 9/9, including exact ulong.MaxValue rendering, full-range double interpolation and overflow-safe decimal Step snapping. Compiled CLR contract review: seven additive Slider parameters plus SliderSize enum; DisposeAsync is only an override of the inherited lifecycle method. Canonical inventory: 802 component properties / 197 methods. Dedicated Chrome/Edge × WebAssembly/production-published InteractiveServer matrix: 104/104 (26 per cell), including Medium/Small hit-target and Chromium accessibility-description assertions. Release full-solution build: 0 warnings/errors; full solution tests: 326/326. Hosted CI on ea4184e: 13/13 workflows passed.

Native acceptance checkpoint (2026-11-30): published InteractiveServer tested under actual Windows 11 High Contrast Black and White; PNG evidence retained. Narrator Speech Recap confirmed Volume 62%, ArrowRight 63%, Home 0%, End 100%, vertical Zoom and disabled Locked setting name/value/state. The Audio balance helper text is linked by aria-describedby and visible, but was not surfaced in Edge UIA HelpText/Narrator; NVDA/VoiceOver were not tested. A pinned @fluentui/web-components 3.1.3 / webLightTheme pixel comparison was recorded: 89.66% identical RGB pixels over the 602×100 card crop, and 78.77% over the track/thumb crop; this is quantified difference evidence, not pixel parity. Evidence and exact limitations are in docs/v3/quality/evidence/BLUENT-SLIDER-NATIVE-AND-FLUENT-REVIEW-2026-11-30.md. The maintainer explicitly delegated final implementation/design review to the project owner and ChatGPT. The delegated technical review was recorded on PR #577, and the Penpot board now displays AI REVIEWED · TASK ACCEPTED. PR #577 was squash-merged into bluent-v3 as 0df020e526c8d16373f0bb6c72da03cc6c7febfd; Issue #442 is closed and Project #5 Status is Done. Component Lab coverage stays representative_only; RangeSlider #443, global #418 foundation/token acceptance and wider #421/#425 acceptance remain separate. Do not merge to Dev/main, publish packages or change 2.x.

## Slider #442 — updated implementation and validation checkpoint — 2026-11-30

The task branch v3/issue-442-slider now includes an independently sized pointer target: 32px minimum height for Medium, at least 24px for Small, and automatic expansion when a custom ThumbSize is larger. The browser probe checks these target dimensions and resolves the Audio balance accessible description in Chromium's AX tree.

Verification on the current local worktree: Chrome/Edge × WebAssembly/production-published InteractiveServer 104/104 (26 per cell); full Release solution build with warnings as errors 0 warnings / 0 errors; full solution tests 326/326. Four JSON reports and twelve PNG screenshots are retained in docs/v3/quality/evidence/BLUENT-SLIDER-*. Dedicated checks separately verify caller-provided aria-describedby in Chromium's AX tree.

The authoritative task board is Penpot file b64f6665-c9ab-80b5-8008-c4ac99d9d000, page 65 8067d431-800c-8049-8009-0528027ab60a, board 8067d431-800c-8049-8009-052802a74cad. The board was reconciled to the implemented custom slider DOM and actual API. This is agent-executed delegated design review, not independent approval. The Edge UIA/Narrator helper-text limitation is still documented; NVDA/VoiceOver are untested.

PR #577 is merged and closed; Issue #442 is closed as completed; Project #5 Status is Done. The task branch was deleted locally and remotely after merge. No Dev/main/v2.x merge, NuGet publication or deployment was performed.

## 2026-11-30 RangeSlider #443 — final product/design acceptance and integration

Issue [#443](https://github.com/vrassouli/Bluent/issues/443) is complete in GitHub Project #5 (Status: Done) after owner-delegated design/product acceptance, successful exact-head CI and integration of implementation and decision records into `bluent-v3`.

- Implementation PR [#579](https://github.com/vrassouli/Bluent/pull/579) was squash-merged into `bluent-v3` at `b2dfb87bd083df6477ba10d7f1a528dd0cf7d1b4`. Documentation/decision synchronization PR [#580](https://github.com/vrassouli/Bluent/pull/580) records the accepted contract in the canonical component guide, design/API contract, review evidence, this project summary and the task Skill.
- Final decision was recorded on Penpot file `b64f6665-c9ab-80b5-8008-c4ac99d9d000`, page 03 / Quality & migration (`07c521b9-e441-80bd-8008-c4ad87df93c3`). Anatomy/state board `deabb4f4-bae0-800e-8008-d5588803df4e` and variants/API board `34bb0146-5016-80a7-8009-0620fd1d3e78` are marked **OWNER-DELEGATED APPROVED**. This is task-scoped delegated product/design acceptance, not an independent human designer signature, third-party certification or claim of one-to-one Fluent Web Components parity.
- Final product policy: retain `ValueRange<TValue>` and existing public signatures; keep stable Lower/Upper thumb identities; never cross, swap or push the opposite endpoint; allow equality and clamp the active thumb at equality; use dependent per-thumb ARIA bounds and fixed Lower→Upper Tab order in both LTR and RTL. Horizontal RTL arrows follow visual direction; vertical Up/Down semantics remain stable. Pointer geometry uses ClientX/ClientY with the viewport rectangle; pointer listeners are disposed. Medium/Small targets are at least 32×32 / 24×24 CSS px. No InputBase/EditContext/form-validation or native form-name/serialization contract is added.
- Implementation evidence: Release build 0 warnings / 0 errors; solution tests 340/340; focused Renderer tests 14/14; dedicated Chrome/Edge × WebAssembly/production-published InteractiveServer matrix 84/84; Forced Colors/token regression 11/11; additive API ledger 8/8; compiled CLR contract regression 12/12. Exact implementation-head CI passed all 13 associated workflows.
- Documentation integration PR #580 exact-head CI: Baseline Quality Gate and Documentation Contract succeeded; Real Compatibility Browser Lab succeeded across all 32 jobs, including Chrome/Edge, WebAssembly/InteractiveServer and fa-IR/de-DE culture-specific SelectField sessions.
- Native Windows High Contrast/Contrast Themes, spoken Narrator/NVDA/VoiceOver, native touch assistive technology, blanket WCAG certification and independent third-party Fluent certification are not claimed. These remain release-verification gates. Component Lab remains `representative_only`.
- No merge to `Dev`/`main`, no stable 2.x change, NuGet publication, release or deployment.
## Tag #447 — implementation and local acceptance checkpoint — 2026-12-01

The isolated v3/issue-447-tag branch contains the v3 Tag implementation and complete local evidence set:
- Existing Title, Dismissable, Icon, OnClick and OnDismiss API is retained; DismissButtonAriaLabel is additive with English/Persian resources.
- Static, dismiss-only, primary-only and combined InteractionTag use distinct native semantics; no nested buttons; parent retains collection-removal ownership.
- Tooltip triggers, Tab focus, Enter/Space activation and native pointer callbacks verified in actual browsers.
- Owned Penpot page 69 contains three editable AI-reviewed proposal boards (anatomy/API, visual states/themes, accessibility/RTL/responsive); they are not independently human-signed.
- /components/tags and /compatibility/tags-server exercise shared WebAssembly and InteractiveServer implementations.
- Local validation: Bluent.UI / Demo.Pages / Demo.SSR Release builds each 0 warnings / 0 errors; solution Release build 0 warnings / 0 errors; solution tests 403/403; focused Tag tests 16/16.
- Chrome/Edge × WebAssembly/InteractiveServer: 28/28 per cell, 112/112 total. Four JSON reports and eight desktop/320px screenshots live under docs/v3/quality/evidence/issue-447/; no unexpected runtime/network failures and cleanup remaining=0.
- Docs contract 0 findings; Skill contract 0 errors; 285 Markdown files checked, 0 broken links.
- Draft PR #584 targets bluent-v3; its first CI run correctly caught the additive Tag CLR parameter snapshot and test-file whitespace. The snapshot now contains only the reviewed DismissButtonAriaLabel delta, its API regression test passes 14/14, and the #418 shared total-property assertion now accounts for the additive Tag parameter (its eight targeted tests pass). The task branch is ready for exact-head CI rerun.
- Still pending: exact-head hosted CI on the revised commit, independent human Penpot acceptance, native Windows Contrast Themes and spoken Narrator/NVDA/VoiceOver. Do not mark Done until the issue's design/review gates and PR merge are complete. No stable Dev/main, v2.x, NuGet publication or deployment is included. #421 remains separate.

Canonical v3 records: docs/v3/components/tag.md, docs/v3/design/TAG-DESIGN-AND-API-CONTRACT.md, migration ledger M34 and .agents/skills/bluent-v3-tag/SKILL.md.

## Spinner #448 — v3 task implementation checkpoint — 2026-12-02

Issue #448 is in progress on the isolated branch v3/issue-448-spinner, based on bluent-v3. The Issue's actual GitHub Project #5 Status is In progress. The owned Penpot page 70 contains editable anatomy/API, size/layout and accessibility/motion boards; the task-scoped design/API decision is recorded in the Issue and docs/v3/design/SPINNER-DESIGN-AND-API-CONTRACT.md. Delegated task review is not represented as an independent human approval or pixel-diff certification.

The implementation preserves the existing Appearance, LabelPosition, Size and Label public surface. A non-empty Label now creates a named role=status; the ring is decorative. An unlabeled Spinner remains visual-only and leaves announcement/aria-busy ownership with the host. The source SCSS adds reduced-motion and forced-colors fallbacks. The /components/spinners page now contains a live parameter playground, accessible labelled/unlabelled examples, size/position/appearance galleries and Spinner-vs-ProgressBar guidance.

Local checkpoint (2026-12-02): focused HtmlRenderer tests 6/6; full Release solution build 0 warnings / 0 errors; full solution tests 409/409; docs/Skill contract checks clean and regression suites 28/28; Sass compilation/CSS bundling completed; Chrome/Edge × WebAssembly/production-published InteractiveServer browser matrix 48/48 (12 per cell), with four JSON reports and twenty PNG captures. Browser-emulated forced-colors is not native OS contrast evidence; spoken Narrator/NVDA/VoiceOver output and exact-head hosted CI remain open. Canonical records: docs/v3/components/spinner.md, docs/v3/design/SPINNER-DESIGN-AND-API-CONTRACT.md, migration M35 and .agents/skills/bluent-v3-spinner/SKILL.md. No stable Dev/main or v2.x changes, NuGet publication, merge or deployment.

## ProgressBar #449 — completed — 2026-12-05

Issue #449 is closed as completed. PR #587 was squash-merged into bluent-v3 as b946a66c422f557b09ecc751cdb6dc0bfcb23d78. Project #5 Status is Done. Exact merged task head cc33c5bafa2c618ffc56f00e9451c978e035cac3; exact-head GitHub Actions passed 13/13 workflows and 56/56 check runs.

- Preserved existing Value, Message, Icon, Color, Size and Indeterminate API/defaults. Root exposes progressbar range semantics; visible Message names it, unlabeled use requires consumer aria-label/aria-labelledby, Indeterminate suppresses aria-valuenow and percentage width. NaN/infinities are handled safely and output is invariant-culture. Component remains informational/non-interactive.
- Added RTL logical alignment/mirrored indeterminate travel, reduced-motion one-cycle behavior, forced-colors Canvas/CanvasText/Highlight with explicit track outline, and wrapping messages. No global tokens or task lifecycle API added.
- Demo /components/progress-bars has live value/color/size/indeterminate controls, semantic colors, both sizes, failure state, Persian RTL composition and accessibility guidance; a separate production-published InteractiveServer compatibility route covers the same showcase.
- Focused HtmlRenderer tests 17/17; full Release solution build 0 warnings / 0 errors; full solution tests 443/443; Sass compilation/CSS bundling completed with existing repository/dependency deprecation notices.
- Chrome/Edge × WebAssembly/production-published InteractiveServer browser matrix 48/48 (12 assertions per cell), no browser runtime/console/network failures. The same 48 assertions were rerun after synchronizing with the latest bluent-v3 base on 2026-12-05; all four cells passed and the four JSON reports/twenty PNGs were refreshed under docs/v3/quality/evidence/issue-449/. Browser-emulated forced-colors is not native Windows Contrast Themes. Spoken Narrator/NVDA/VoiceOver acceptance is not claimed.
- Canonical records: docs/v3/components/progress-bar.md, docs/v3/design/PROGRESSBAR-DESIGN-AND-API-CONTRACT.md, migration M39, .agents/skills/bluent-v3-progressbar/SKILL.md; quality runners are scripts/quality/run_v3_progressbar.ps1 and scripts/quality/probe_v3_progressbar.mjs.
- Owned Penpot Page 71 (file b64f6665-c9ab-80b5-8008-c4ac99d9d000; page f430d751-d0e0-8079-8009-091000fc3afc) has three editable boards, all labelled AI REVIEWED · DESIGN ACCEPTED after PNG export and visual review. Thickness (2/4 px), equal 68% semantic-color samples, dark theme/no Inverted API, accessible-name options, decorative icon and host-owned supplemental text are reconciled with source. This delegated AI design acceptance is not independent human sign-off or pixel-diff/native OS/spoken AT certification. The task branch includes the asset-ordering CI fix (3262b4c); exact final task head cc33c5ba passed 13/13 workflows and 56/56 checks, then PR #587 was squash-merged as b946a66c. Issue #449 is closed and Project #5 is Done. No Dev/main/2.x changes, NuGet publication, stable release or deployment.

## Skeleton #450 — delegated technical review checkpoint — 2026-12-04

Issue #450 is in Review on Project #5. The project owner/ChatGPT completed the delegated technical review on 2026-12-04; no blocking defects were found. PR #588 targets bluent-v3 and is ready to squash-merge. API/design acceptance is recorded in the issue and Penpot page 72 has three DESIGN APPROVED boards.

The additive SkeletonAnimation enum (Wave, Pulse, None) is implemented alongside the existing Shape API. The component root is decorative (aria-hidden=true) and prevents unmatched attributes from overriding its reserved ARIA/focus boundary. CSS adds Pulse/None, reduced-motion and forced-colors fallbacks. /components/skeletons provides a live playground and composition/host-loading examples; /compatibility/skeletons-server exercises the same page in production-published InteractiveServer.

Local evidence: focused HtmlRenderer tests 5/5; Demo.Pages Release build 0 warnings/0 errors; four local Chrome/Edge × WebAssembly/InteractiveServer cells pass 16/16 each (64/64 total); browser-emulated reduced motion and forced-colors plus 320px/RTL are covered. Four JSON and twenty-four PNG captures are retained under docs/v3/quality/evidence/issue-450/. Native OS contrast and spoken assistive-technology acceptance are not claimed. Full solution Release build/test passed (0 warnings/errors; 414/414); the compiled API contract regression passes 15/15 with the reviewed Skeleton.Animation-only snapshot delta; the Issue #418 additive API ledger regression passes 8/8. Exact-head hosted GitHub Actions for PR #588 head b38bb6ee1408f895522e8892427c638402f1aa8b completed 13/13 workflows successfully. All 13 exact-head workflows passed, including Component Lab and Real Compatibility Browsers (32/32 jobs). The shared NumericField forced-colors test probe was corrected to inspect the enabled/disabled stepper pair on one bounded fixture; NumericField product runtime/API/CSS was unchanged. Local NumericField checks passed 14/14 and 40/40 browser assertions per Chrome/Edge × WebAssembly/Server cell. PR #588 is ready for squash integration into bluent-v3. No v2.x, stable branch, NuGet publish, merge or deployment.

## 2026-12-05 ActionCard #453 — completed closeout

Issue #453 is **Closed** and GitHub Project #5 Status is **Done**. PR [#594](https://github.com/vrassouli/Bluent/pull/594) was squash-merged into `bluent-v3` on 2026-12-05 at `1e52484e67b6b9f9ba03d0f5850c81d20dd86726` (task head `c7310e0728870470a4a342a7d4760c7eebf02f1c`). All 13 exact-head GitHub Actions workflows and all reported jobs passed. No v2.x, stable Dev/main, release branch, NuGet publication or deployment was changed.

- Added native primary button/link semantics and a sibling disclosure control when a card also has expanded content. Href takes precedence over OnClick; HeaderAction stays independent; IsExpandedChanged receives the next Boolean state; DeferredLoading mounts once and retains panel state after collapse.
- Added a semantic group root, keyboard reachability for the inherited Tooltip trigger, accessible names/tabindex passthrough, disabled-link semantics, focus-visible, forced-colors, reduced-motion, RTL-aware and narrow-layout styling.
- Added /components/action-cards, focused HtmlRenderer tests, canonical v3 component/design docs, migration M42, changelog and task Skill.
- Owned Penpot file b64f6665-c9ab-80b5-8008-c4ac99d9d000, page 74 f0396373-e533-80a1-8009-0ccab6d983b8, has four editable boards labelled AI REVIEWED · DESIGN ACCEPTED under maintainer-delegated task review, including board 4 (sizing/density) documenting the intentional single-size API and the source-backed responsive reflow. This is not independent human signature or pixel-diff certification.
- Final local evidence: focused renderer tests 8/8; full Release solution build 0 warnings / 0 errors; full solution suite 462/462; Bluent.UI, Demo.Pages and Production SSR builds clean; Sass build passed with existing repository/dependency deprecation notices. Chrome/Edge × WebAssembly/Production InteractiveServer matrix 64/64, including the fr-FR HeaderAction culture scenario, with no runtime/console/network errors; 20 full-page PNGs passed integrity checks. Native Windows Contrast Themes passed 8/8 on Windows 11 Pro build 28000 / Chrome / production InteractiveServer. Exact-head hosted CI passed 13/13 workflows and all reported jobs on task head `c7310e0728870470a4a342a7d4760c7eebf02f1c`. Four owned Penpot boards are AI REVIEWED · DESIGN ACCEPTED under task-scoped delegated AI review. The spoken Narrator/NVDA/VoiceOver output, independent human designer signature and approved light-theme pixel-diff certification are not claimed. Screenshot captures are environment-specific diagnostics because native High Contrast Black was enabled on the host. PR #594 is merged; Issue #453 is Closed; Project #5 is Done.

## 2026-12-05 Tooltip #456 — implementation in progress

- Project #5 moved Issue #456 through Ready to In progress after confirming foundations #417/#418/#419/#420/#425 and the separately accepted #421 Component Lab platform prerequisite. The broader #421 66-family coverage ledger remains In progress; the #456 authorization is a one-issue exception to the #552 queue pause.
- Task branch: v3/issue-456-tooltip from bluent-v3; PR base remains bluent-v3 only.
- Figma fallback design: Bluent v3 working file page 26:2, board 184:27, light set 184:14 and dark set 185:22. Penpot access unavailable; design decision and provenance are in docs/v3/design/TOOLTIP-DESIGN-AND-API-CONTRACT.md.
- Source changes add tooltip-only ARIA/pointer/dismissal behavior, dynamic registration lifecycle, dedicated Tooltip surface semantics and responsive/reduced-motion/forced-colors styling. The live demo, v3 reference, contract, focused tests, migration row and Skill are in progress.
- Current evidence checkpoint: focused Tooltip tests 4/4; JS bundle build, Bluent.UI Release build, Demo.Pages Release build, and Sass build passed at separate checkpoints. Full solution gates and real Chrome/Edge × WebAssembly/production InteractiveServer browser evidence remain pending. No spoken AT/native OS acceptance is claimed.
- No stable Dev/main, released 2.x source/docs, NuGet package, release or deployment was changed.

## 2026-12-06 Popover #457 — completed and merged

- Project #5 Status: **Done**. PR [#599](https://github.com/vrassouli/Bluent/pull/599) was technically reviewed and squash-merged into `bluent-v3` on 2026-12-06 at `784738166eae915f7dc1a34c0e3f76a914355694`. Issue [#457](https://github.com/vrassouli/Bluent/issues/457) is closed as completed. The isolated task branch was `v3/issue-457-popover`.
- Implementation preserves the public Popover API and fixes the missing-service diagnostic to name `IPopoverService`. Demo covers all 12 placements, optional arrow, SameWidth, bounded content, nested surfaces and live detached Light/Dark/Light theme inheritance. No new public Popover API was introduced.
- Local verification: Release solution build 0 warnings / 0 errors; full tests 467/467; focused Popover tests 9/9; JavaScript bundle tests 26/26; foundation compatibility 5/5; Docs/Skills contracts passed; Markdown local links checked in 313 files. Real Chrome/Edge browser evidence: 394/394 assertions, 18 validated PNGs, zero runtime errors and browser cleanup remaining=0.
- Hosted exact-head GitHub Actions on `fe618a0116189b5652363e7822183de8bbb61678`: **56/56 successful, zero failures**. Dedicated Popover matrix: Chrome/Edge WASM 114/114 each; Chrome/Edge production InteractiveServer fixture 83/83 each.
- Penpot Page 76 in owned file `b64f6665-c9ab-80b5-8008-c4ac99d9d000` was reviewed under the maintainer-delegated AI/agent self-review. All four boards are marked **AI REVIEWED · DESIGN ACCEPTED**: anatomy/API `cbe18687-07f7-8067-8009-0d390c808685`; placements/appearance `cbe18687-07f7-8067-8009-0d390fc42d59`; interaction/accessibility `cbe18687-07f7-8067-8009-0d39180c4653`; theme/responsive/RTL `cbe18687-07f7-8067-8009-0d3fd010649f`. This is not an independent human designer signature or pixel-diff baseline.
- Native Windows High Contrast Black and White were tested with the detached Popover visibly open in Edge. The same semantic group surface remained visible at approximately 479.7 × 90.6 CSS px with system contrast colors. Four captures and detailed notes are retained under `docs/v3/quality/evidence/issue-457/acceptance-2026-12-06/`; Windows High Contrast was restored to its initial disabled state, flags 126, original High Contrast Black scheme.
- Actual NVDA 2026.3.0.58174 Speech Viewer confirmed trigger expanded/collapsed, detached grouping name, in-surface Switch accessible name and on/off state. Space toggled the focused Switch, Escape dismissed the Popover and restored focus to the trigger. The selected speech excerpt is retained. The temporary Speech Viewer startup preference was removed; original NVDA config was restored byte-for-byte and verified by SHA-256 `C189685BB3977482DC0A89905777DF160371EE2D392DA10DF493B326F081CD88`.
- Limits: task-scoped native High Contrast and NVDA acceptance are complete; this is not blanket WCAG certification, an independent human design signature/pixel-diff approval, or a Narrator/VoiceOver cross-reader claim. Debug-only Hot Reload settings produced a 404 during the local session; the actual demo route responded HTTP 200 and shipped Fluent font loaded HTTP 200. The detached Popover itself had no horizontal overflow at the tested viewport.
- Scope boundary respected: no merge to Dev/main/stable, no NuGet publication, release or deployment. The PR author cannot submit an APPROVE review on their own PR; the delegated technical review was recorded as a COMMENT review before merge.## 2026-12-06 — Issue #459 Dialog implementation checkpoint

Issue [#459](https://github.com/vrassouli/Bluent/issues/459) is being implemented on isolated branch `v3/issue-459-dialog`, targeting `bluent-v3`. Project #5 remains **In progress**. The component lifecycle, animation-event boundary, responsive sizing/scroll behavior, demo, source-derived v3 reference, API/design contract, asset inventory and task Skill have been updated without changing released 2.x APIs. The tracked Sass output and packaged minified CSS were regenerated from `_dialog.scss`.

Local verification: focused `DialogContainerTests` 15/15; Bluent.UI, Demo.Pages and Demo Release builds passed with warnings as errors; current-source Chrome/WebAssembly runtime probe passed **17/17** and retained its JSON plus three PNG captures under `docs/v3/quality/evidence/issue-459/`. The real-browser run uncovered and fixed the wrapper `max-height: inherit` regression that otherwise allowed body content to overflow the viewport.

The Penpot page 79 and all three Dialog boards are now titled **AI REVIEWED · V3 PROPOSAL**. Technical parity review corrected the size board to match CSS: Small 300px, Medium 600px, Large 900px, FullWidth viewport-fit with 16px safe insets. This is not independent designer approval or pixel-diff signoff.

Historical checkpoint superseded by the completed Dialog record below: final head 90116ff5b10c5d143cb0efee47b24df1413332ba passed 13/13 workflows and 36/36 compatibility jobs; PR #604 merged and Issue #459 closed.

See [Dialog evidence](../docs/v3/quality/evidence/issue-459/README.md) and the task Skill for reproduction and limitations.


## 2026-12-06 — Issue #459 Dialog runtime coverage follow-up

The earlier checkpoint above records the then-current 17/17 WebAssembly run and the first unsuccessful Server attempt. That state is superseded by a corrected, source-matched runtime probe and a real fixture:

- Added `src/Bluent.UI.Demo.SSR/Components/Pages/DialogsInteractiveServerProbe.razor`, which hosts the exact shared `Dialogs` showcase and `Containers` portal at `/compatibility/dialogs-server` under `InteractiveServer`.
- Re-ran the same 25-assertion probe in Chrome 158: **25/25 WebAssembly** and **25/25 production-published InteractiveServer**. Both prove the current shared Dialog implementation, not a mock.
- Extended the browser probe to wait for entrance animation completion and measure all four size values: Small 300px, Medium 600px, Large 900px, FullWidth = layout client width − 32px (1248px at 1280px available width; 1233px with a 15px classic scrollbar), preserving 16px safe gutters. Short viewport/body-only scroll, nested animation isolation, modal/modeless semantics, AX tree, focus/key flow and reduced motion remain green.
- Added the dedicated `dialog-runtime` four-cell Chrome/Edge × InteractiveServer/WebAssembly job to `.github/workflows/v3-compatibility-browsers.yml`; it retains JSON and PNG evidence per cell. First exact-head hosted results are pending.
- Updated the canonical reference, design/API contract, task Skill, evidence README and component router. The Penpot source remains AI-reviewed proposal/technical parity, not a claim of independent visual sign-off or pixel-diff acceptance.

Historical checkpoint before the final exact-head run. The later compatibility run cleared the unrelated Label Info / Chrome / fa-IR assertion; all 36/36 jobs passed. PR #604 merged; Issue #459 closed and Project #5 Status Done.

See [Dialog evidence](../docs/v3/quality/evidence/issue-459/README.md), the [canonical component record](../docs/v3/components/dialog.md) and the task Skill for reproduction and limitations.


## 2026-12-06 — Issue #459 Dialog RTL/theme/Forced Colors follow-up

The local probe was expanded from 25 to **31 assertions** for both Chrome render modes. The six added checks exercise RTL direction and portal bounds, actual Light/Dark host-token changes, and Forced Colors system surface/text/border plus a calculated text contrast ratio of 21:1 in Chromium emulation. The matching Dialog surface CSS now uses `Canvas`/`CanvasText`, a visible system-color border and no shadow under `forced-colors: active`; Sass output and packaged CSS were regenerated.

Current local results: **31/31 WebAssembly** and **31/31 production-published InteractiveServer**. Both reports and seven captures per mode are retained under `docs/v3/quality/evidence/issue-459/`. These are browser emulation results, not native Windows Contrast Themes, physical keyboard, or spoken screen-reader acceptance. The previous hosted four-cell 25-assertion matrix passed 4/4; the expanded 31-assertion probe must be verified on a fresh exact source head before review. No status promotion, merge, package publication or deployment is implied by these local passes.


## 2026-12-07 — Issue #459 native Windows named-modal keyboard follow-up

A Windows 11 Pro build 28000 / Edge 158.0.4370.61 task-head test ran with the real Windows High Contrast Black scheme enabled. The native system state reported `matchMedia('(forced-colors: active)') === true`. The Dialog rendered the native dark system surface, white text/border, a 1px visible edge, no shadow and 16.29:1 computed contrast. Edge's Accessibility Tree exposed the named modal with its name, description and `modal=true`.

The named-modal keyboard run passed **6/6** checks using Edge DevTools Protocol keyboard events on that actual Windows host: initial focus on the caller-supplied input, Tab movement to the close button, forward Tab wrap, reverse Shift+Tab wrap, Escape dismissal and focus return to the launcher. Five PNG captures and a machine-readable JSON report are retained under `docs/v3/quality/evidence/issue-459/`. This is automated keyboard-event injection, not physical keyboard hardware acceptance. Spoken Narrator/NVDA/VoiceOver remains unverified.

Windows accessibility preferences were restored and verified to the original snapshot (Flags 126, High Contrast disabled, empty scheme fields and original `Custom.theme` active). Temporary Edge profile, demo host and worktree were cleaned; the primary `Dev` working tree was not touched. Penpot anatomy-board subtitle was corrected to show completed source-parity review and pending independent design approval; the three boards remain AI-reviewed proposals, not independent designer sign-off or pixel-diff certification.


## 2026-12-07 — Issue #459 Windows Narrator speech checkpoint

Windows Narrator Speech Recap was opened while the named accessible modal was active in Edge on Windows 11 Pro build 28000. It recorded `Reference name, edit, Quarterly review,` and `Review details dialog, Close review details, button,`. This confirms actual Narrator speech output for the initial-focus field label/value and the accessible Dialog title/role plus close-button name/role. The long dialog description and a continuous full-dialog reading sequence were not observed, so this is partial Narrator evidence rather than a full screen-reader certification. NVDA/VoiceOver and physical keyboard hardware remain unverified.


## Historical checkpoint — Issue #459 moved to Review (2026-12-07; superseded by completion below)

The active Dialog task is now at the formal **Review** gate. Project #5 item \u0060PVTI_lAHOAEdZtc4Blq2dzg_vReE\u0060 was changed from \u0060In progress\u0060 to \u0060Review\u0060 with the GitHub Projects API/CLI and then re-read to verify the value. PR [#604](https://github.com/vrassouli/Bluent/pull/604) is **Ready for review**, open, unmerged, and targets \u0060bluent-v3\u0060. Latest pushed head is \u00607e8203530ea44d2832b831220ad6a0de2e42cbb9\u0060.

The application-source head \u006092095588\u0060 passed exact-head GitHub Actions **13/13 workflows**, **30/30 compatibility jobs**, and all four Dialog runtime cells at **31/31** (Chrome/Edge × WebAssembly/InteractiveServer). Latest evidence-only/documentation head \u00607e820353\u0060 contains no application-source changes; local Docs contract (0 findings), Skills contract (7 files / 0 errors), Markdown link check (321 files), PNG evidence integrity and \u0060git diff --check\u0060 passed after the final Narrator additions. No new Actions run was reported for that evidence-only commit.

Penpot Page 79 and the three editable Dialog boards are **AI REVIEWED · DESIGN ACCEPTED** under the user's delegated design authority; the board subtitle makes clear this is not an independent human signature or pixel-diff baseline. Native Windows High Contrast Black and six named-modal keyboard-event checks are documented. Narrator Speech Recap partially confirmed the spoken Dialog title/role, close-button name/role and initial field label/value; the description and continuous reading were not confirmed. Physical keyboard hardware, NVDA and VoiceOver remain untested.

At that historical checkpoint, PR #604 was Ready for review and #459 had just moved to Review. The subsequent final CI passed 13/13 workflows and 36/36 compatibility jobs; PR #604 was squash-merged into bluent-v3 as 832278366c06a4220aa40ce784ace1bd71d48d2a, Issue #459 closed and Project #5 Status Done.

## Dialog #459 — current synchronized checkpoint (2026-12-07)

- Dev01 canonical workspace `C:\Projects\Bluent`; isolated branch `v3/issue-459-dialog`. The local branch now contains both merge commits `49d897dd` (latest `bluent-v3` base, including Menu #461) and `eaca34b0` (latest PR docs/router commit `d3d22bc`). No `Dev`, `main`, stable/2.x, package, release or deployment branch was changed.
- Migration ledger: Menu #461 owns M46; Dialog #459 is M47; MenuList #462 owns M50. Changelog, component router, Dialog/MenuList references, design/API contracts, task Skills and evidence READMEs are aligned. Older 2026-12-06 paragraphs below are historical checkpoints superseded by this one.
- Dev01 local verification after the Menu base merge: Release solution tests **476/476**; Bluent.UI, Demo.Pages and Demo host Release builds **0 warnings / 0 errors**; v3 docs contract **0 findings**; Skills contract **7 files / 0 errors**; Markdown links **327 files**; TypeScript ESM/global webpack builds successful; Popover bundle/source contract passed; focused Popover/interaction contracts **26 + 36 + 5** passed.
- Sass compilation succeeded; only upstream deprecation warnings. The generated `components.css` had no semantic diff and was restored. Dev01 has no local Chrome/Edge executable; do not claim a new local browser probe. Hosted exact-head CI must run on the pushed final branch head.
- Dialog browser/native evidence remains as recorded: Chrome 158 31/31 on WebAssembly and 31/31 on production-published InteractiveServer; exact prior hosted run on `92095588` was 13/13 workflows and 4/4 Dialog cells at 31/31. Native Windows High Contrast Black is verified; keyboard flow passed 6/6 via DevTools-injected events, not physical hardware. Narrator Speech Recap is partial; NVDA/VoiceOver and full spoken-reading/physical-keyboard acceptance remain unverified.
- Historical pre-merge checkpoint (superseded by the completed record below): at that time Project #5 was Review and PR #604 was Ready for review; final CI, merge, issue closure and Done tracking are recorded in the completion entry below.

## Dialog #459 — completed (2026-12-07)

- Canonical execution host: Dev01 only. PR #604 was squash-merged into bluent-v3 as 832278366c06a4220aa40ce784ace1bd71d48d2a; tested PR head 90116ff5b10c5d143cb0efee47b24df1413332ba.
- The remote task branch was deleted after merge; the local task branch was deleted. Dev01 is on bluent-v3 at the merge commit. No VHD-PC4 work was performed.
- GitHub Issue #459 is closed as completed; GitHub Project #5 Status is Done; Epic #416's Dialog checklist is checked. Epic #416 remains open, and #421 remains open for its separate project-wide demo/coverage ledger.
- Menu #461 owns migration M46; Dialog #459 owns M47; MenuList #462 owns M50. Changelog, component router, Dialog/MenuList references, design/API contracts, task Skills and evidence READMEs are aligned.
- Dev01 validation: Release solution tests 476/476; full solution and Bluent.UI / Demo.Pages / Demo Release builds 0 warnings / 0 errors; public inventory 66/66 families without drift; docs contract 0 findings; Skills contract 7 files / 0 errors; Markdown links 327 files; TypeScript ESM/global builds successful; Popover/interaction contracts 26 + 36 + 5 passed. Sass compilation succeeded with upstream deprecation warnings only; no semantic generated-CSS diff was retained.
- Exact-head GitHub Actions for 90116ff5b10c5d143cb0efee47b24df1413332ba: 13/13 workflows and 36/36 actual compatibility jobs succeeded; zero failures. Chrome/Edge × WebAssembly/InteractiveServer Dialog cells each passed 31/31 assertions, with JSON and screenshot artifacts retained.
- Native Windows High Contrast Black is verified. Six keyboard transitions used DevTools-delivered events, not physical hardware. Narrator Speech Recap was partial; physical-keyboard testing, NVDA, VoiceOver and full spoken reading remain unverified. Penpot was accepted under maintainer-delegated design review, not independent human signature or pixel-diff certification.
- No Dev, main, stable/2.x source, NuGet package, release or deployment was changed.

## Historical checkpoint — 2026-12-07 Issue #463 DropdownSelect implementation

- Work is isolated on `v3/issue-463-dropdownselect` from `bluent-v3`. The narrow maintainer exception for **#463 only** is recorded in [#552](https://github.com/vrassouli/Bluent/issues/552#issuecomment-7482400367) (2026-12-07); it does not authorize #464 or resume the wider post-first-18 queue. Foundations #417/#418/#419/#420/#425 are closed. The #421 Component Lab platform prerequisite was independently accepted by the maintainer on 2026-11-02 ([decision](https://github.com/vrassouli/Bluent/issues/421#issuecomment-6573052748)) and integrated via #551/#557; #421 remains In progress only for its wider 66-family coverage ledger. Project #5 Status for #463 is In progress. All normal #463 design/API/Fluent/demo/browser/accessibility/docs/migration and review gates remain mandatory.
- Owned Penpot Page 80 has three editable DRAFT boards (anatomy/API, state/placement, accessibility/keyboard/responsive/RTL). No independent human design signature or pixel-diff acceptance is claimed.
- Implementation retains the existing public DropdownSelect API, uses a native Button trigger with shared Popover disclosure state, separates trigger/Tag/clear actions, localizes value-specific accessible names, maps HideClear through CanClear, hydrates externally changed multi Values through ItemProvider, and emits detached callback snapshots.
- Added `/components/dropdown-selects`, canonical v3 reference, design/API contract, task Skill, M49 migration record and unreleased v3 changelog/index entries.
- Local evidence: focused renderer tests 7/7; full Release solution build 0 warnings/errors; full tests 494/494; Sass rebuilt (legacy upstream deprecation warnings); docs contract 0 findings; Skill contract 7 files/0 errors; Markdown links 333 files; `git diff --check` clean.
- Real-browser evidence: Chrome/Edge × WebAssembly/production-published InteractiveServer, 108/108 assertions (27/27 each cell). Covers listbox semantics/virtualization keyboard, Enter/Space, Escape/focus return, outside-click, TopStart/BottomStart, WASM Light/Dark, forced-colors emulation, reduced motion, RTL and 320px page-overflow. Native Windows Contrast Themes, spoken screen-reader evidence, exact-head hosted CI, human design sign-off and complete 12-placement reflow remain pending. Issue #463 remains In progress under the narrow #463-only maintainer exception; no PR/Review transition or stable Dev/main/2.x source/package/release/deployment has been made.


## 2026-12-08 — Issue #463 DropdownSelect completion checkpoint

- Branch remains isolated on v3/issue-463-dropdownselect, based on bluent-v3. PR #610 targets bluent-v3; no Dev/main/2.x source, package, release or deployment is changed.
- Penpot Page 80 (6b3b1721-c479-8045-8009-0f67fd8994bf) contains four editable AI-reviewed boards: anatomy/API, states/placement/tokens, accessibility/keyboard/RTL, and implementation parity/native accessibility (b6acb7b9-393b-80c1-8009-106cf2aaad91). The two lower boards' page-relative child coordinates were corrected. The status records engineering/agent self-review, not an independent human designer signature or pixel-diff approval.
- Shared Popover rebinds managed disclosure state to the current trigger node and reconciles JS-owned aria-expanded / aria-controls after Blazor Server DOM replacement. It also propagates trigger computed CSS direction to all detached surfaces and observes scoped dir changes, preserving logical Start/End in RTL for menus, listboxes and generic Popover surfaces.
- Local verification: focused renderer tests 7/7; Release solution build with warnings as errors 0 warnings / 0 errors; full solution tests 494/494; Popover JS bundle contract 28/28; Popover foundation compatibility 5/5.
- DropdownSelect browser matrix: Chrome/Edge × WebAssembly/production-published InteractiveServer = 208/208 (52/52 per cell). All 12 public Placement values have measured centered LTR and scoped RTL geometry, including Floating UI direction consumption and visual-viewport-bounded flip/alignment fallback.
- Shared root Menu regression matrix after the Popover change: 160/160 (Chrome/Edge × WebAssembly/production InteractiveServer, 40/40 each). This is a separate four-cell Menu runtime regression matrix, not DropdownSelect acceptance evidence.
- Native Windows High Contrast Black and White / headed Edge / production InteractiveServer: 38/38 each, with actual OS forced-colors and a visible 2px system-colored listbox outline. Both runs restored the exact initial OS state (flags=126, High Contrast disabled, stored scheme High Contrast White).
- Native NVDA 2026.3.2 on Edge / production-published InteractiveServer: **39/39 assertions**. The corrected probe captures 13 actual NVDA speech-engine utterances and matches all five required control announcements (`Select departments`, `Filter options`, `Options`, `Name 0`, `1 of 100`). UI Automation confirms trigger/filter/listbox/active-option transitions; Escape restores trigger focus, `aria-haspopup=listbox`, `aria-expanded=false`, and the popup is dismissed. Narrator and VoiceOver were not tested. Temporary NVDA process/profile was cleaned and the user's configuration remained unchanged.
- Exact-head GitHub Actions for `283a341c312f01689c426a2811fda43a231318e8` passed **14/14 workflows**, including **36/36 Real Compatibility Browser jobs**, with 0 failures. PR #610 is ready for Review against `bluent-v3`; Project #5 Status for #463 is Review. The four editable Page 80 boards were reviewed under the maintainer-delegated design direction and marked AI REVIEWED · VERIFIED; this is not an independent third-party signature or pixel-diff certification. Evidence remains under `docs/v3/quality/evidence/issue-463/`. No Dev/main/2.x source/package/release/deployment has changed.

## 2026-12-10 — Bluent v3 Issue #468 (List) implementation checkpoint

- Project #5 Status: **In progress**. Work remains isolated on `v3/issue-468-list`, based on `bluent-v3`; PR target is `bluent-v3` only. No stable Dev/main/2.x code or release was changed.
- Owned Penpot file Bluent v3 Design System, Page 85 has three editable List boards for anatomy/API, state/theme/responsive and keyboard/ARIA/RTL. They remain Draft / Review Required; independent human design approval is not claimed.
- Implementation preserves ItemsList/ListItem public parameters and distinguishes listbox selection, native navigation, and action/static list semantics. DataList and DropdownList internal composition remains on a guarded legacy path; HierarchyItemBrowser uses None mode.
- Focused renderer tests: 7/7. Release solution build: 0 warnings / 0 errors. Full .NET suite: 536/536.
- Chrome/Edge × WebAssembly/production InteractiveServer local runtime: 80/80 assertions. Browser-emulated forced-colors/reduced-motion and AX-tree evidence are recorded; native Windows Contrast Themes and spoken NVDA/Narrator/VoiceOver acceptance remain unverified.
- The task remains unreleased. Move to Review only after the PR and evidence are ready; do not mark Done until accepted and merged into `bluent-v3`.

### 2026-12-11 — Issue #468 List final evidence checkpoint

- Branch: `v3/issue-468-list`; PR #618 targets `bluent-v3`. The List implementation, local verification and previously recorded exact-head CI remain as documented above; this checkpoint adds genuine 200% browser zoom evidence and the authorized Figma design fallback.
- Native headed Microsoft Edge zoom test on the production-published InteractiveServer route passed **7/7** using actual Win32 `Ctrl+Shift+OEM_PLUS` input (not CSS/CDP emulation): DPR 1→2; CSS viewport 1016→508px; no horizontal page overflow; all four options remain visible with 36px height; `Ctrl+0` restores the initial DPR and viewport exactly; no unexpected browser errors. JSON and three screenshots are in `docs/v3/quality/evidence/issue-468/zoom/`.
- Penpot MCP was unavailable. The repository-authorized Figma fallback now contains three editable List boards in the owned Bluent v3 working file `JfxkDgSbNr8W0ppUZPQPHc`, page `00 · Foundation research (#417)`: anatomy/API `292:5`, states/themes/responsive `292:63`, keyboard/ARIA/RTL `292:120`. The 200% zoom badge on board `292:63` is now green and says `200% ZOOM · 7/7`. This records delegated AI technical review, not independent human design sign-off or pixel-diff parity. Original Penpot Page 85 remains Draft / Review Required pending its connection.
- Canonical references updated: `docs/v3/design/LIST-DESIGN-AND-API-CONTRACT.md`, `docs/v3/quality/evidence/issue-468/README.md`, and `.agents/skills/bluent-v3-list/SKILL.md`.
- Current state (2026-12-11): List #468 is **Done**. [PR #618](https://github.com/vrassouli/Bluent/pull/618) was squash-merged into `bluent-v3` as `1b1d375e0a15c6b308d66611df57b1da1cf7fd39`; Issue #468 is closed and the actual Project #5 Status is **Done**. Exact-head CI passed 14/14 workflows (Compatibility Browsers 30/30 jobs). No merge to stable `Dev`/`main` or publication of 2.x artifacts.
## 2026-12-11 MessageBar #471 — completed and integrated

- [x] #471 — MessageBar: [PR #622](https://github.com/vrassouli/Bluent/pull/622) was delegated-reviewed and squash-merged into `bluent-v3` as `4b28922728c138b7129d84ab16e55c70c7e8819a` from final reviewed head `0cb77e625e08c36d22e59fb1ff61e5fb1f5b4444`. [Issue #471](https://github.com/vrassouli/Bluent/issues/471) is closed; the actual GitHub Project #5 Status is Done.
- Source preserves `MessageBarType` and established parameters/callbacks, synchronizes external `Dismissed` transitions in both directions, preserves `OnDismiss` override precedence, and adds nullable optional `DismissButtonLabel` with English/Persian resources, intent-appropriate live-region roles and sibling Actions/Dismiss controls.
- Design: editable Figma fallback in the owned Bluent v3 Design System, page 0:1, 20 variants in Component Set 348:426 and three boards 348:192 / 348:290 / 348:358. Delegated design/technical parity review accepted under the maintainer's explicit direction; no independent third-party design signature or pixel-diff certification is claimed.
- Exact-head hosted CI passed on `0cb77e625e08c36d22e59fb1ff61e5fb1f5b4444`: Compatibility Browsers 34/34, Popover/DropdownSelect 9/9, Component Lab 4/4, Firefox, WebKit, package boundary, baseline Release build/tests, component/API census, docs, Skills and token contracts.
- Local validation: focused MessageBar renderer tests 10/10; combined compiled CLR regressions 21/21; additive API ledger 8/8; full solution tests 567/567; Release solution build 0 warnings/errors; docs contract 0 findings; Skills contract 0 errors; 373 Markdown files / 0 broken links.
- Runtime evidence: Chrome/Edge MessageBar InteractiveServer 11/11 each; native Windows High Contrast Black 9/9; Popover startup retry Chrome/Edge 93/93 each. High Contrast White and spoken Narrator/NVDA/VoiceOver output are not claimed.
- Canonical files: `docs/v3/components/message-bar.md`, `docs/v3/design/MESSAGEBAR-DESIGN-AND-API-CONTRACT.md`, `docs/v3/design/MESSAGEBAR-API-ASSET-INVENTORY.md`, migration M59, `docs/v3/quality/evidence/issue-471/README.md`, and `.agents/skills/bluent-v3-messagebar/SKILL.md`.
- Integration is confined to unreleased `bluent-v3`; no `Dev`/`main`/stable/2.x code, NuGet publication, stable release or deployment changed.

## 2026-12-11 Accordion #469 — implementation and native accessibility evidence

- PR #621 (`v3/issue-469-accordion` → `bluent-v3`) contains the Accordion implementation/API checkpoint. One additive `AccordionPanel.HeadingLevel` parameter is the entire public API delta.
- Local verification: full Release solution build 0 warnings/errors; 557/557 tests; 13/13 focused renderer tests; compiled API regressions 20/20; existing #418 ledger 8/8; real browser matrix 88/88 across Chrome/Edge × WebAssembly/InteractiveServer.
- Native Windows Contrast Themes: 16/16 headed Edge assertions across High Contrast Black and White; original system accessibility state exactly restored.
- NVDA 2026.3.2: 8/8 with real Speech Viewer/debug speech events, accessible Button names/state announcements and native keyboard navigation to independent HeaderAction.
- Figma boards and source/API/runtime received a delegated design parity audit under explicit user direction; see `docs/v3/design/ACCORDION-DESIGN-REVIEW.md`. This is not an independent designer signature or pixel-diff certification.
- Exact-head hosted CI was green across all 13 workflows on `1d477b31993c86b9a54dd33ffa1f4b949dd20e28`; it must be repeated after the native evidence/documentation commit.
- Keep #469 in Project #5 In progress until that exact-head CI is green and PR #621 is review-ready. Do not mark Done before integration into `bluent-v3`; no Dev/main/stable/2.x merge, package publication or deployment is authorized.

## Completed task — Overflow #472 (2026-12-12)

- **Merged:** PR [#625](https://github.com/vrassouli/Bluent/pull/625) squash-merged into `bluent-v3` at `88dab1fbaa0549c7c54218d20d5b724766e0ba64`. Exact PR head: `b2a58e62f4d427f28531c5d70f681665975d9c0b`.
- **Tracking:** Issue [#472](https://github.com/vrassouli/Bluent/issues/472) is closed; the actual GitHub Project #5 Status is **Done**. The merged task branch was automatically deleted. Follow-up tracking was recorded on Epic #416.
- `Bluent.UI.Components.Overflow` remains an abstract public composition base. Toolbar and TabList retain ownership of their consumer APIs, item semantics and keyboard behavior.
- The scoped lifecycle defect is fixed: both JS observers are retained/disconnected idempotently; .NET invokes JS cleanup before releasing interop references.
- **Local verification:** Release solution build 0 warnings/errors; 568/568 tests; lifecycle checks 5/5 source + 1/1 .NET interop; four Chrome/Edge × WASM/production InteractiveServer consumer runs 96/96; docs/Skills/Markdown/inventory contracts and JS bundle parity pass.
- **Hosted verification:** 10/10 workflows and 60/60 checks passed on the exact merged head.
- Design/API review is recorded in three editable Figma boards, version `2431956177976943092`, and `docs/v3/quality/evidence/issue-472/ACCEPTANCE-2026-12-12.md`. This is delegated task-scoped acceptance, not independent human designer sign-off or pixel-diff certification.
- Evidence bounds: the Overflow browser matrix is horizontal LTR; vertical behavior is source-audited; shared Popover RTL behavior has separate #457 runtime coverage, not direct Overflow RTL geometry. Native Windows Contrast Themes, spoken screen-reader output and blanket WCAG certification are not claimed.
- No Dev/main/stable/v2.x source, package publication, release or deployment was changed.

## 2026-12-12 Toolbar #473 — implementation checkpoint (in progress)

- Scope is limited to #473 under its one-issue exception recorded in #552. Project #5 Status moved Backlog → Ready → In progress; broader queue and #552 scope remain unchanged.
- Branch v3/issue-473-toolbar was created from current origin/bluent-v3. No Dev/main/2.x or release action is part of this task.
- Figma fallback boards on page 0:1: 449:260 anatomy/API, 449:301 state/responsive, 449:378 keyboard/accessibility. Saved version 2431966794608916811; all remain DRAFT.
- Initial implementation adds host role/orientation and scoped roving focus; preserves public API; adds primary icon-only MenuLabel fallback; adds axis-correct ToolbarDivider semantics. Shared Overflow/Popover/MenuList ownership remains unchanged.
- Local checkpoint: focused renderer tests 6/6; Bluent.UI Release build 0 warnings/errors; Demo.Pages Release build 0 warnings/errors; TypeScript ESM/global build passed. Full CSS/solution/browser/exact-head hosted validation pending.
- Canonical v3 reference, design/API contract, source inventory, M62 migration, evidence log, task Skill and expanded demo recorded. No 2.x consumer document modified.

## 2026-12-12 Toolbar #473 — browser matrix complete

- Final probe scripts/quality/probe_v3_toolbar.mjs and runner scripts/quality/run_v3_toolbar.ps1 passed Chrome/Edge × WebAssembly/production-published InteractiveServer: 74/74 total assertions (18/18 per WASM cell, 19/19 per Server cell).
- Both Server cells completed SignalR HTTP 101. All four cells verified toolbar keyboard axes/RTL, click/toggle, Dropdown/MenuList ownership, actual measured Overflow, focus repair, More menu focus/traversal, and no application JS/HTTP/network failures. All four QA browser-process cleanups left zero owned processes.
- Reports: docs/v3/quality/evidence/issue-473/{webassembly-chrome,server-chrome,webassembly-msedge,server-msedge}.json. Native OS Contrast Themes / spoken AT and human design sign-off are not claimed. Full solution checks, hosted CI and PR remain.

## 2026-12-12 Toolbar #473 — nested Popover/focus-repair and final browser matrix

- Final probe now includes two regression cases: Toolbar hosted inside another Popover surface must retain its own arrow-key navigation; when the currently focused command becomes disabled, focus moves to the next visible source-order command.
- Root-relative popup exclusion prevents a Toolbar from mistaking an ancestor Popover surface for its own nested menu. Focus repair now uses source order even when the previous item is disabled/removed.
- Final Chrome/Edge × WebAssembly/production-published InteractiveServer matrix: 86/86 assertions (21/21 per WASM cell, 22/22 per Server cell). Both Server cells SignalR 101. Four JSON reports refreshed; zero runtime errors and all QA-owned browser processes cleaned up.
- Full solution build/test and final PR review remain to rerun after these last composability refinements.

## 2026-12-12 Toolbar #473 — final browser matrix and Popover contract

- Final CDP matrix: Chrome/Edge × WebAssembly/production-published InteractiveServer, 94/94 assertions (23/23 per WASM cell, 24/24 per Server cell). Reports under docs/v3/quality/evidence/issue-473; both Server cells SignalR 101. Zero application JS/HTTP/network failures and all QA browser processes cleaned up.
- Nested Popover behavior follows the shared Popover contract: its detached surface retains natural DOM Tab order and does not trap/reorder focus. Toolbar observes its own ancestor visibility chain and restores exactly one roving entry point when that surface opens; its Arrow navigation remains active while focused. Do not claim Tab from trigger must directly enter a detached generic Popover surface.
- Dynamic disabled focus repair moves to the next visible command in source order. Full Release solution/test and exact-head CI still remain before Review.

## 2026-12-12 Toolbar #473 — compiled CLR gate remediation

- Hosted Public Component Census exposed one frozen contract mismatch: Toolbar declared a public DisposeAsync() override even though the member already existed through Overflow. The runtime behavior was intended but the new declared public method caused metadata drift.
- Replaced it with an explicit IAsyncDisposable.DisposeAsync() re-map, which still disposes the private Toolbar JS module and awaits base disposal without adding a public declared method.
- Bluent.UI Release build: 0 warnings / 0 errors. Frozen compiled CLR contract now passes: 140 types, 8 shared bases, 827 declared component properties; public source census passes.
- Full Release solution build: 0 warnings / 0 errors; full tests 574/574; focused Toolbar tests 6/6. Final Chrome/Edge × WebAssembly/production InteractiveServer matrix repeated: 94/94; both Server cells SignalR 101; no runtime JS/HTTP/network failures.
- This remediation is on the isolated Toolbar task branch and is not merged/released.

## 2026-12-12 Toolbar #473 — MenuList consumer compatibility restored

- Hosted Menu Runtime Contract exposed a fixture selector mismatch: the existing shared MenuList consumer probe expected the Toolbar dropdown trigger accessible name Open menu, while the expanded Toolbar demo had renamed it to Backward.
- Restored the stable MenuLabel Open menu with the corresponding folder-open icon; updated the Toolbar CDP probe to use the stable name.
- Re-ran the independent MenuList consumer probe: Chrome/Edge × WebAssembly/production InteractiveServer, 24/24 assertions per cell (96/96 total).
- Re-ran Toolbar browser matrix: Chrome/Edge × WebAssembly/production InteractiveServer, 23/23 per WASM and 24/24 per Server (94/94 total). All reports are current; both Server cells SignalR 101.
- No MenuList component implementation was changed; the issue was demo fixture compatibility.


## 2026-12-14 AppBusyIndicator #490 — delegated review complete; Review checkpoint

- Task branch `v3/issue-490-appbusyindicator` remains isolated from stable `Dev`/`main` and 2.x. PR [#652](https://github.com/vrassouli/Bluent/pull/652) targets `bluent-v3`; no merge, package publish, release or deployment occurred.
- Exact pre-review head `c1173caa508ae0c62cdd9c10941451f18cbf1a90` is clean on MacBook and passed hosted compatibility run [#49250702331](https://github.com/vrassouli/Bluent/actions/runs/49250702331): 30/30 jobs successful; the AppBusyIndicator Chrome/Edge × WebAssembly/InteractiveServer matrix is 88/88 (22 each). Four raw JSON artifacts were downloaded and independently inspected.
- Delegated AI source/API/lifecycle/accessibility/design review complete. Penpot Page 98 has three boards marked AI REVIEWED · ENGINEERING ACCEPTED (DELEGATED); progress track/active/highlight shapes were corrected to the existing Large ProgressBar 4px height. The shell board was visually exported; two other boards were validated by structured Penpot readback because their export endpoint returned blank canvases. No pixel-diff or independent human design sign-off is claimed.
- No unresolved source-level high-severity finding remains. Browser forced-colors/reduced-motion are emulated, CDP pointer coordinates are not physical mouse input, Safari WebDriver minimum viewport is 336px, and native OS Contrast Themes/spoken screen-reader acceptance are not claimed.
- The reusable #421 Component Lab platform prerequisite was accepted and integrated through PR #551/#557; its wider 66-family coverage ledger remains independently In Progress and is **not a blocker** to #490 Review. Do not change #421 metrics or mark it Done. #490 moves to Review with PR #652 Ready for Review; it is not Done until accepted and merged into `bluent-v3`.

## 2026-12-20 — Issue #666 — Calendar Jalali localization

- Project #5: In progress · P2 · S. Isolated branch: v3/issue-666-calendar-jalali-localization, based on bluent-v3.
- Calendar uses explicit Persian resources for Jalali month, weekday, compact weekday and accessible day labels only for Persian cultures with PersianCalendar; week presentation is Saturday-first.
- Resource keys are mirrored in neutral and fa-IR resource sets because actual WebAssembly verification exposed missing satellite resolution when fa-IR was supplied explicitly.
- Culture.DateTimeFormat.Calendar continues to own all date arithmetic and selection semantics. The en-US and he-IL paths are unchanged.
- Renderer: 11/11; Release solution build: 0 warnings/errors; Release solution tests: 1073/1073. Local Chrome WebAssembly confirms fa-IR, en-US and he-IL runtime paths.
- Penpot Page 89 supplemental board is DRAFT. No stable branch, NuGet release or deployment is included.


## 2026-12-20 — Bluent #667 — shared Demo page entrance (completed)

- **Done:** Issue [#667](https://github.com/vrassouli/Bluent/issues/667) closed as completed; GitHub Project #5 Status is **Done** after the explicit In progress → Review → Done transitions.
- [PR #731](https://github.com/vrassouli/Bluent/pull/731) was accepted under delegated AI technical review and squash-merged only into `bluent-v3` as `d9b38f1d2a1cb0fab71c7c20f47a20006e66f683` from reviewed head `720a7958b635792c9fcef4ba5429a547db8ee3ec`.
- One private `DemoPageTransition` owns the route-keyed `anim-slide-in-end anim-fade-in` wrapper and reduced-motion media rule. Both Demo `MainLayout` and `CompatibilityLayout` use it; query/hash-only updates do not replay, real path changes do. Existing scroll/menu behavior and RTL logical direction are preserved. Six page-local duplicate entrance declarations were removed.
- The review found and fixed the live Razor `RouteKey="@_pageTransitionKey"` binding defect; regression assertions reject the former literal-string binding. Navigation subscriptions are disposed correctly. No Bluent.UI public API or library animation utility changed.
- Local Release build: 0 warnings / 0 errors; full tests: 1,088/1,088; focused route tests: 2/2; quality-gate tests: 56/56. Local Chrome: WASM 112/112 and Server 111/111; native browser site zoom passed at 200% and 400% without overflow.
- Exact-head hosted CI: 58 completed check runs — 51 successful, 7 non-applicable skipped, 0 failed, 0 pending. Chrome/Edge × Interactive Server/WebAssembly passed all four acceptance cells (111/111 or 112/112).
- Delegated AI source/design review is recorded on PR #731; this is not represented as a human reviewer or independent designer sign-off. Penpot was read structurally because export failed; no pixel-diff certification is claimed. Native Windows Contrast Themes and spoken Narrator/NVDA/VoiceOver acceptance were not performed.
- Task branch was automatically deleted after merge. No `Dev`, `main`, stable/2.x merge, package publication, release or deployment occurred.
- Evidence: `docs/v3/quality/evidence/issue-667/README.md`; task Skill: `.agents/skills/bluent-v3-demo-page-transition/SKILL.md`.
