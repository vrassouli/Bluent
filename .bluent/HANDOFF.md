## 2026-12-22 Demo Charts navigation #742 — completed integration

- Merged into `bluent-v3` via PR #742 at `2f64ca53d7ada07079ad2b86c57579a67d8eb358`.
- Root cause was a keyed route-transition wrapper remounting the subtree containing `@Body`; the fix keeps the wrapper stable and replays its existing entrance animation after render, respecting reduced motion. No Chart/Gauge API or Chart.js behavior was changed.
- Chrome and Edge WebAssembly navigation probes passed 71/71 each; full Release solution validation recorded 1,105/1,105 tests. Retained details and captures: `docs/v3/quality/evidence/issue-742/README.md` and its `runtime/` folder.
- Penpot Page 140 documents the route/lifecycle ownership boundary. Review notes are AI-performed; no independent human designer, native Contrast Themes, or spoken assistive-technology sign-off is claimed.
- The change is confined to `bluent-v3`; no `Dev`, `main`, stable/2.x, package release, or deployment action was taken.

## 2026-12-21 Fluent Parity Audit #552 — latest continuation checkpoint

- Baseline was a clean MacBook checkout of bluent-v3 at abd09f819d5991fa8a9610429ec9289025529421; all new work is isolated on v3/issue-552-fluent-parity-audit-rebuild. dev, main and the archived issue-552-fluent-parity-audit remote branch are preserved.
- Rebuilt docs/v3/quality/FLUENT-PARITY-RETRO-AUDIT.md and .json against the merged source, child Issues #428–#445, their integrated PRs, retained browser/native evidence and current Penpot pages. The former 2026-10-19 matrix was stale and treated all families as unreviewed.
- Current disposition: 18/18 product Issues are closed/Project #5 Done; five families have evidence for their bounded, issue-specific accepted scope; thirteen remain implemented but have one or more design, visual, native accessibility, upstream crosswalk or evidence gaps; no reproducible untracked component source defect was established. No duplicate product Issue was created and #552 remains In progress.
- Penpot file Bluent v3 Design System, page 139 (a48a01d2-f644-807b-8009-212694f6843c), board #552 · 18-family parity audit and evidence decision map · AI authored (a48a01d2-f644-807b-8009-2126953df1c5) records the repeatable audit/evidence workflow. This is not a component design or per-family approval.
- Slider Audio-balance description finding was reassessed against WAI-ARIA / Core-AAM. The old Windows probe checked UIA HelpText (30013), not FullDescription (30159), which is the property mapped from aria-describedby; automatic Narrator Speech Recap omission alone is inconclusive. The finding is unresolved / insufficiently measured, not a confirmed interop defect. The 104/104 browser matrix exposes the description in Chromium AX. A native Windows retest must capture FullDescription and test the on-demand Narrator description interaction; NVDA/VoiceOver remain untested. See docs/v3/quality/evidence/BLUENT-SLIDER-ARIA-DESCRIPTION-STANDARDS-CROSSWALK-2026-12-21.md.
- Delegated Penpot follow-up on 2026-12-21: Label pages 48–49 and Link page 50 were reconciled against merged source and retained browser evidence, then marked AI REVIEWED · V3 PROPOSAL. Switch page 58 was reviewed and relabelled; RadioGroup page 59 and Badge page 67 already had AI REVIEWED boards and their page/board labels were aligned. These reviews are not independent human designer sign-off or pixel-diff/WCAG certification. TextField core #432 28-state design/API decisions were accepted by delegated review on 2026-11-14; DRAFT labels on pages 17–20 apply to visual/contrast artifacts, not a pending core #432 design decision.
- Canonical component lifecycle statements and the stale Icon, SelectField, DateField, TimeField and MaskedField task Skill headers were corrected to reflect their merged PRs. 2.x consumer references remain authoritative; no package release or deployment is implied.
- Initial validation on the recovered MacBook workspace: audit matrix checker PASS (18 families; all source/test/demo/evidence paths exist); v3 docs contract PASS (0 findings); v3 Skills contract PASS (8 reviewed files, 0 errors); Markdown links PASS (681 files); `git diff --check` PASS. Release `RegexSampleGeneratorTest` suite PASS: 1,105/1,105, 0 failed, 0 skipped.
- PR #741 exact-head CI review exposed only documentation/contract drift in the initial draft: (1) a case-mismatched SelectField culture evidence link on Linux; (2) SelectField canonical docs did not state the actual High Contrast White/UIA test boundary and explicitly say Narrator was not tested; (3) the RadioGroup Skill and Switch canonical doc lacked the exact “not a released v3 API” lifecycle phrase required by their existing fail-closed contracts. Corrected the path and added exact-case validation to the audit checker; clarified the verified SelectField evidence without claiming Narrator; and restored the explicit unreleased API boundary while keeping the merged PR status truthful.
- Follow-up local family checks now PASS: RadioGroup #436 source/evidence checker plus regression tests 19/19; Switch #435 source/evidence checker plus regression tests 20/20; SelectField #437 source/evidence checker plus regression tests 32/32. `npm ci`, Sass `build:scss`, `node --check scripts/quality/probe_v3_switch.mjs`, Switch checker and regression tests also pass; Sass emits upstream Bootstrap/Sass deprecation warnings only. Consumer Skill coverage PASS (58 UI families / 67 routes). Product source remains unchanged. The delegated AI acceptance review is now retained at `docs/v3/quality/reviews/issue-552.md`; all 18 matrix rows link to it. PR #741 closeout commit `ffabd0d78d88f50d6442b6465ccf4b45a7226a69` records the review decision and family-level residual dispositions; exact-head Actions are running again. The PR description now distinguishes audit completion from Fluent parity certification. Keep Project #5 In progress and PR Draft until the exact current head is green; then advance through Review and merge into `bluent-v3` only. Current result remains 5 verified-scoped, 13 evidence/approval gaps, 0 confirmed implementation gaps, 0 blanket Fluent approvals.


## 2026-12-20 Bluent #667 — shared Demo page entrance (completed)

- **Done:** Issue [#667](https://github.com/vrassouli/Bluent/issues/667) is closed as completed; GitHub Project #5 Status is Done.
- [PR #731](https://github.com/vrassouli/Bluent/pull/731) was accepted under delegated AI technical review and squash-merged into `bluent-v3` as `d9b38f1d2a1cb0fab71c7c20f47a20006e66f683` from exact reviewed PR head `720a7958b635792c9fcef4ba5429a547db8ee3ec`.
- Shared transition behavior, query/hash no-replay, route replacement, reduced motion, RTL direction, event disposal and preservation of scroll/menu behavior are verified. The literal Razor route-key binding defect found during review was corrected and regression-tested.
- Local Release solution build: 0 warnings / 0 errors; full tests 1,088/1,088; focused route tests 2/2; quality gate 56/56. Hosted exact-head checks: 51 success, 7 non-applicable skipped, 0 failed/pending; Chrome/Edge × Server/WASM four-cell browser acceptance passed.
- AI review and findings are recorded on PR #731. Penpot board was structurally reviewed but export was unavailable; no pixel-diff or independent human designer sign-off is claimed. Native Windows Contrast Themes and spoken screen-reader testing are not claimed.
- The task branch was automatically deleted. No Dev/main/stable 2.x merge, NuGet publication, release or deployment occurred.

## 2026-12-20 DockContainer title contrast #662 — implementation checkpoint

- GitHub Project #5 Status: **In progress**. Isolated branch: `v3/issue-662-dockcontainer-contrast`, created from `bluent-v3`; PR base is `bluent-v3` only.
- Source fix is deliberately narrow: the built-in `.bui-dock-container > .header > .title` uses `--colorNeutralForeground1`; the existing header surface remains `--colorNeutralBackground2`. No public API or runtime behavior changed. Caller-provided `HeaderContent` remains consumer-owned.
- Owned Penpot **Bluent v3 Design System**, Page 135, #662 board `7a328fe9-730b-808a-8009-1ffc2d210d13`; AI-reviewed engineering draft, not human designer sign-off or pixel-diff certification.
- Initial implementation commit: `a066f2ac5249511da6abeb0701a6401a862f81a5`.
- Validation: DockPanel renderer tests 8/8; full Release solution build 0 warnings / 0 errors; full Release tests 1,080/1,080; source/theme guard PASS (20 theme files, 10 Light / 10 Dark); focused Python contracts 3/3; docs and Skill contracts PASS; 663 Markdown link checks PASS; public inventory unchanged (140 candidates / 66 retrieval families); `git diff --check` PASS.
- Chrome 159 production-published SSR/CSS probe: 9/9; five built-in titles measured Light 14.87:1 and Dark RTL 16.48:1; Dark RTL 390px/320px, no shell overflow; More action keyboard focus maintained; zero runtime/HTTP errors; owned browser cleanup remaining=0. JSON and four screenshots are under `docs/v3/quality/evidence/issue-662/browser-production/`.
- Explicit runtime limits: local InteractiveServer readiness marker remained false, so the browser result is computed CSS against production-published SSR DOM, not live SignalR acceptance. The probe injects the actual generated Bluent theme/component CSS bundles because the local host's linked `_content/Bluent.UI/*.css` sheets exposed zero CSS rules. Edge is not installed on this MacBook. Native Windows Contrast Themes, spoken Narrator/NVDA/VoiceOver, independent human design approval and pixel-diff certification are not claimed.
- Exact-head hosted CI is pending. Keep Project #5 **In progress** until the PR/evidence and hosted checks are ready; then advance to Review. No `Dev`, `main`, stable/2.x source, NuGet, release or deployment changes.

## 2026-12-19 DockBar #545 — implementation checkpoint

- Issue #545 is In progress on isolated v3/issue-545-dockbar from bluent-v3.
- Scope preserves existing DockBar API and Button/DockService ownership; no new product behavior or arrow-key model is introduced. Parent lifecycle fix remains #482 / PR #646.
- Canonical docs, API inventory, design contract, M114, task Skill, rotated demo and dedicated renderer tests are in this branch.
- Penpot Page 132 boards remain DRAFT; connected plugin was suspended, so fresh visual review, human design sign-off and pixel-diff are not claimed.
- Keep all work on bluent-v3; no Dev/main/2.x, NuGet publication or deployment.

## 2026-12-17 MenuDivider #526 — implementation checkpoint

- GitHub Project #5 Status: **In progress**. Isolated branch: `v3/issue-526-menudivider` from `bluent-v3`; no Dev/main/stable/2.x source, package, release or deployment changes.
- Design-first work exists in the owned Bluent v3 Design System Penpot file, page 118, with three editable boards for anatomy/API, visual states/composition, and accessibility/keyboard/RTL. Ownership boundary: decorative MenuDivider versus semantic MenuItemGroup #527; MenuList #462 owns navigation.
- Implemented `aria-hidden="true"`, filtering of role/tabindex/aria-hidden/contenteditable/accesskey/event attributes, logical layout/token styles and forced-colors system border. Added focused renderer/API tests (3/3), Persian RTL demo, full Release validation (905/905), and Chrome/Edge × WebAssembly/production InteractiveServer browser matrix (36/36 per cell; 144/144).
- Canonical reference, design/API contract, task Skill, M96 migration, changelog, and browser evidence ledger are present. Browser forced-colors is emulated; native Windows Contrast Themes and spoken screen-reader verification are not claimed. Exact-head hosted CI and delegated final review remain before Review/merge.
## 2026-12-14 HierarchyTreeBrowser #491 — implementation checkpoint

- Issue #491 / GitHub Project #5 Status: **In progress**. Isolated branch: `v3/issue-491-hierarchy` from current `bluent-v3`; PR target will be `bluent-v3` only. No `Dev`, `main`, stable/2.x source, package, release or deployment changes.
- The original dependency note was clarified in the issue: #417/#418/#419/#420/#425 are closed; the reusable Component Lab prerequisite from #421 was separately accepted by the maintainer in PR #557 (2026-11-02), while #421's broader 66-family ledger remains open. `HierarchyItemBrowser` is separately routed to #539; #491 focuses `HierarchyTreeBrowser` and its recursive renderer.
- Created three editable boards on owned Penpot page 99 in Bluent v3 Design System for anatomy/API, RTL/theme/responsive and keyboard/ARIA/lifecycle. These are AI-authored engineering design drafts, not human designer sign-off or pixel-diff certification.
- Source fix: forward `AdditionalAttributes` to the composed Tree so the root can receive `aria-label` / `aria-labelledby`; Tree continues filtering structural overrides. Harden child loading with latest-request-wins and collapsed/disposed guards; snapshot recursive registrations during refresh.
- New v3 canonical docs, design/API contract, API/asset inventory, `/components/hierarchy-tree-browsers` demo, M75 migration entry, changelog, issue Skill and issue evidence were added. The legacy 2.x hierarchy reference remains untouched.
- Focused renderer tests: 5/5 passed. `Bluent.UI.Demo.Pages` Release build: 0 warnings / 0 errors. Release solution build: 0 warnings / 0 errors; full Release suite: 731/731; Docs/Skills/Markdown/inventory/Component Lab contracts clean; macOS Chrome Hierarchy matrix: WebAssembly 27/27 and production-published InteractiveServer 24/24, including SignalR 101, real CDP pointer hit-tests, RootOnly and worker-thread RefreshAsync. Dedicated hosted Hierarchy Chrome/Edge × WebAssembly/Server matrix added; it is pending on the updated PR head. Hosted exact-head CI: 10/10 workflows green. Dedicated Hierarchy Windows matrix: Chrome/WASM 27/27, Chrome/Server 24/24, Edge/WASM 27/27, Edge/Server 24/24; 30/30 Compatibility Browser jobs succeeded. PR #653 is open/unmerged and awaiting maintainer review; native Windows Contrast Themes and spoken AT remain unverified. Native Windows Contrast Themes and spoken Narrator/NVDA/VoiceOver have not been tested.

## 2026-12-12 Overflow #472 — completed and integrated

- PR [#625](https://github.com/vrassouli/Bluent/pull/625) was squash-merged into `bluent-v3` at `88dab1fbaa0549c7c54218d20d5b724766e0ba64` from exact tested head `b2a58e62f4d427f28531c5d70f681665975d9c0b`.
- Issue [#472](https://github.com/vrassouli/Bluent/issues/472) is **Closed**; actual GitHub Project #5 Status is **Done**; Epic #416 received the completion update. The merged task branch was automatically removed; the local checkout is now on a dedicated completion-record branch based on `bluent-v3`.
- Exact-head hosted CI: **10/10 workflows, 60/60 checks passed**. Local Release solution build: 0 warnings/errors; full tests: 568/568; lifecycle: 5/5 source + 1/1 interop; Chrome/Edge × WASM/production InteractiveServer: 96/96.
- The JS ResizeObserver and MutationObserver now have retained, idempotent disposal; .NET calls JS cleanup before releasing its JS-object proxy and module. No public standalone Overflow API was introduced.
- Delegated design/API acceptance is recorded in Figma version `2431956177976943092` (three editable boards) and `docs/v3/quality/evidence/issue-472/ACCEPTANCE-2026-12-12.md`; it is not an independent human designer signature or pixel-diff certification.
- Evidence bounds remain explicit: horizontal LTR direct Overflow browser coverage; vertical is source-audited; shared Popover RTL is covered separately by #457, not direct RTL Overflow geometry. Native Windows Contrast Themes and spoken screen-reader output are not claimed.
- Integration is only into unreleased `bluent-v3`; no Dev/main/stable/v2.x source, package publication, release or deployment changed.

## 2026-12-11 NavList #466 — implementation and delegated review checkpoint

- Work is isolated in the PR task tree `v3/issue-466-navlist` → `bluent-v3`; the original MacBook3 checkout contains concurrent #468 work and must not be reset or cleaned as part of this task.
- NavList implementation preserves its source-verified public API and adds native named navigation/list semantics, native anchors + sibling disclosure buttons, scoped nested Escape/focus handling, Drawer ownership, `AutoCloseDrawer`, demo/docs/Skill/API inventory and migration mapping.
- Shared Popover focus restoration was hardened after the previous hosted Windows Chrome/WASM run exposed an async InteractiveServer focus race: exact trigger + generation ownership, post-render focus repair only for render-caused focus drift, and cancellation on trusted user pointer/keyboard/click input.
- Local acceptance: Release solution build 0 warnings / 0 errors; `RegexSampleGeneratorTest` 544/544; Release builds for UI, Demo.Pages, Demo and SSR all pass; docs/Skills/Markdown/source contracts pass; Popover bundle 34/34 and foundation compatibility 8/8; NavList Chrome/WASM 19/19; Popover Chrome/WASM 124/124 and production InteractiveServer 93/93; headed macOS system keyboard 13 trusted key events; Drawer route-close/Escape/zero-motion checks pass.
- Design: Penpot was unavailable, so the authorized Figma fallback was used in the existing [Bluent v3 Design System](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc) working file. Page `00 · Foundation research (#417)` contains three editable boards (nodes `298:3`, `298:45`, `298:89`) marked **DELEGATED DESIGN ACCEPTED** after source/API/interaction parity review. This is not independent human designer sign-off or pixel-diff certification.
- Hosted exact-head GitHub Actions remain mandatory after the final task commit is pushed. Keep Project #5 In progress until a reviewable PR and exact-head CI are green; then move to Review, perform delegated technical review and merge only into `bluent-v3`. Close #466 / mark Done only after merge.
- Native Windows Contrast Themes and spoken Narrator/NVDA/VoiceOver were not run; browser forced-colors emulation / AX snapshots are not substitutes. No blanket WCAG claim. No Dev/main/2.x source, package publication, release or deployment changes.

## 2026-12-10 NavList #466 — superseded implementation checkpoint (historical)

- Continue on `v3/issue-466-navlist`; PR target is `bluent-v3` only. Project #5 Status is In progress.
- Source and API contract: `docs/v3/components/nav-list.md`; design contract: `docs/v3/design/NAVLIST-DESIGN-AND-API-CONTRACT.md`; source inventory: `docs/v3/design/NAVLIST-API-ASSET-INVENTORY.md`; evidence: `docs/v3/quality/evidence/issue-466/README.md`; task Skill: `.agents/skills/bluent-v3-navlist/SKILL.md`.
- Penpot file `b64f6665-c9ab-80b5-8008-c4ac99d9d000`, page `68e15949-3fec-800f-8009-135751a6a635`, three boards remain DRAFT. Do not describe design acceptance/parity as complete.
- The current focused HtmlRenderer suite passes 8/8. Re-run JS bundle, Sass, `Bluent.UI`, Demo.Pages, Demo.SSR, full tests, Docs/Skills/Markdown link contracts on the final head. Then run a real Chrome/WebAssembly probe for native Tab/Enter/Space/Escape, nested focus return, focus-out collapse, current-route semantics, drawer ownership, RTL, reduced motion and responsive overflow. Save JSON/PNG reports with exact source SHA.
- Native Windows Contrast Themes and spoken Narrator/NVDA/VoiceOver are not yet tested. Do not move to Review until exact-head local/hosted evidence and design review are ready. Keep all work unreleased and isolated from Dev/main/2.x.

## 2026-12-09 DropdownList #464 — implementation checkpoint

- Project #5 Status is **In progress**. Work is isolated on `v3/issue-464-dropdownlist`, created from `bluent-v3` at `e92f9c93`. No Dev/main/stable/2.x/package/release/deployment changes.
- Connected Edge to the owned Penpot file **Bluent v3 Design System** through MCP. Page 82 (`a447c3e1-4964-807c-8009-1202f7b42f06`) contains three editable DRAFT boards for anatomy/API, state/virtualization, and accessibility/keyboard/RTL. No design approval is claimed.
- Existing #411 multi-value hydration was already fixed in #463 PR #610; #464 preserves it and adds provider-refresh/unresolved-value regression coverage. Current `ListItem` exposes no per-option Disabled API; type-ahead is also not implemented. Both are explicitly excluded, not shown as supported behavior.
- Implemented scalar one-way Value synchronization (without requiring ValueChanged), rejects mismatched ItemProvider results so stale selection does not remain visible, and makes virtualized active-item requests latest-wins/cancellable on keyboard movement, filter change and disposal. Focused tests 10/10.
- Added `/components/dropdown-lists` showcase and source-grounded v3 reference, API/asset inventory, DRAFT design/API contract, task Skill and migration M52. Demo.Pages Release build: 0 warnings / 0 errors. Release solution build 0 warnings/errors; full .NET suite 508/508; production SSR host build passes; Chrome/Edge × WebAssembly/production InteractiveServer browser matrix 62/62 (four reports and screenshots, no JS exceptions). Exact-head hosted CI and maintainer/design parity review remain pending; Penpot Page 82 is DRAFT.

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

- GitHub Project #5 Status remains **In progress**. Issue #461 stays on isolated branch `v3/issue-461-menu`, targeting `bluent-v3`; no `Dev`, `main`, stable/v2.x, package or deployment changes are included.
- Draft PR [#601](https://github.com/vrassouli/Bluent/pull/601) contains the Menu root implementation. Source commit `956d161a` fixes the Edge/Server dismissal rebind race; evidence refresh commit `c5d023b0` updates the 91/91 Server and 122/122 WASM Popover captures. The branch is being synchronized with the latest `bluent-v3` history; exact-head CI must be refreshed after the merge commit.
- Exact CI on source commit `956d161a` passed: Interaction Source Contract 5/5 jobs (Popover Chrome/Edge × Server/WASM), Menu Runtime 4/4 cells (40/40 each), and Button Runtime 1/1. Local Release build: 0 warnings / 0 errors; full suite 472/472; Popover runtime Chrome 91/91 Server and 122/122 WASM; Menu 40/40 in both Chrome renderers; Button-managed menu 52/52 in both renderers.
- Scope: #461 owns the existing `Menu.Trigger`, `Menu.Items` and `Menu.Placement` contract, inherited host identity/style/Tooltip, managed Bluent Button disclosure, Popover controlled surface, accessible-name routing to the single existing `MenuList role=menu`, placement and root open/close lifecycle. `MenuList` remains #462, `MenuItem` #517, `MenuDivider` #526 and `MenuItemGroup` #527. No public Menu parameter, component type, enum or token is introduced.
- RTL correction: shared Popover copies the trigger's computed `direction` onto a detached Menu surface before positioning; logical `BottomStart` aligns to the trigger's RTL start edge. The `/components/menus` showcase includes BottomStart/TopEnd/RightStart, Persian RTL, `aria-labelledby`, fallback naming and a live InteractiveServer compatibility route.
- Design: existing Figma boards 213:169, 213:305 and 213:375 were read back and inspected. They remain **DRAFT · ENGINEERING PARITY CHECKED · MAINTAINER SIGN-OFF PENDING**. Roboto is a temporary canvas font because Segoe UI is absent; runtime typography is unchanged. No independent designer sign-off or pixel-diff acceptance is claimed.
- Migration impact is recorded as **M46** because the merged Overlay #458 entry owns M45. #462/#517 remain separately owned and their source/public APIs are unchanged.
- Acceptance boundaries: no human design-board sign-off, pixel-diff certification, native Windows Contrast Themes, native OS UI Automation, or spoken Narrator/NVDA/VoiceOver evidence. Browser forced-colors emulation is not a substitute. Keep Project #5 In progress and PR Draft until exact-head CI is green after base sync, design-owner review is recorded, and the PR is accepted into `bluent-v3`.

## 2026-12-06 Overlay #458 — completed and integrated into bluent-v3

- Overlay #458 is complete: `v3/issue-458-overlay` was squash-merged by PR #602 into `bluent-v3` as `e207d22d73e1bf8f76d9635eb1d242ee8e0db2ac` (reviewed task head `2c5a873c62d647320eeb75044ef820d5c3d33657`). Issue #458 is closed as completed; GitHub Project #5 Status is Done. The wider post-first-18 queue remains paused.
- Overlay API remains `ChildContent` + `OnClick` plus inherited base/Tooltip members. Theme scrim now consumes `--colorBackgroundOverlay` (Light .4 / Dark .5); viewport/z-index/fade/reduced-motion invariants remain.
- `/components/overlays` demonstrates root click bubbling, child-owned stop-propagation and Dialog sibling composition. Dialog supports opt-in accessible naming, Escape and focus return; current Drawer parity gaps are tracked separately in #460.
- Figma board `210:155` / set `209:170` now contains editable 320/768/1440 viewport, RTL and forced-colors specimens plus exact inherited API inventory. Extra specimens are schematic. Typography decision: Roboto is a Figma-only preview fallback; product retains the Segoe UI-first `--fontFamilyBase` stack. Delegated Fluent-aligned decision recorded; no separate human sign-off gate.
- Local gates: Bluent.UI and Demo.Pages Release builds 0/0; focused renderer 3/3; source contract 6/6; docs/Skills checks clean. Real Chrome WASM 21/21, no runtime exceptions. Native HC/NVDA evidence is scoped in the evidence README; the saved transcript is from the earlier MessageBox trigger. Evidence README/report/PNG in `docs/v3/quality/evidence/issue-458/`.
- Current browser probe verifies named Dialog ARIA semantics, Escape and focus restoration (21/21). Targeted native HC screenshot and prior NVDA name/description announcement are retained with their launcher limitation. Final task head `2c5a873c62d647320eeb75044ef820d5c3d33657` passed **10/10 hosted workflows**, zero failures/pending; PR #602 squash-merged as `e207d22d73e1bf8f76d9635eb1d242ee8e0db2ac`. Drawer semantics/focus/Escape remain in #460. No merge or stable/v2.x/package/deployment changes.

## 2026-12-03 ProgressBar #449 — AI design acceptance and review handoff

- Issue #449 is complete on `v3/issue-449-progressbar`; PR [#587](https://github.com/vrassouli/Bluent/pull/587) targets `bluent-v3` and remains open/unmerged. Project #5 Status is Review, not Done.
- **Delegated AI product/design decision: ACCEPT.** Owned Penpot file `Bluent v3 Design System` (`b64f6665-c9ab-80b5-8008-c4ac99d9d000`), Page 71 (`f430d751-d0e0-8079-8009-091000fc3afc`), boards `f430d751-d0e0-8079-8008-09104ffc87f8`, `f430d751-d0e0-8079-8009-091147ff7a4c`, and `f430d751-d0e0-8079-8009-091148008fc2`. All three boards are AI REVIEWED · DESIGN ACCEPTED; live PNG exports were visually inspected.
- Design parity fixes: all visual size samples now match Small 2 px / Large 4 px; Brand/Success/Warning/Error comparisons all use 68%; dark theme is explicitly a token example (no Inverted API); accessible naming covers `aria-label` and `aria-labelledby`; Icon is rendered only with Message and is always decorative; the 68% supplemental line is host-owned; 200–400% zoom is explicitly unverified.
- Local evidence: focused renderer tests 17/17; full Release solution build 0 warnings/errors; full suite 425/425; Chrome/Edge × WebAssembly/production-published InteractiveServer 48/48 with four JSON reports and twenty PNG captures; Sass build completed with existing dependency/repository deprecation notices.
- Exact implementation head `bb7a0765f48232912b02afa294cec6504d45c98c` passed 13/13 hosted workflows and 56/56 check runs. The design-review documentation follow-up requires its own exact-head hosted run.
- Native Windows Contrast Themes, spoken Narrator/NVDA/VoiceOver and automated screenshot pixel-diff are not claimed. This is delegated AI design acceptance, not a human signature. No merge into `Dev`/`main`, no v2.x change, stable package publication, release or deployment.

## 2026-12-01 FileSelect #444 — delegated decision and platform evidence checkpoint

- PR #581, branch v3/issue-444-fileselect → bluent-v3; latest previously pushed evidence head 1b080e75c5867dc1c16ee96d9f25fdbb6e8a3bc6. PR remains Draft/open/unmerged until the newest evidence commit receives green exact-head CI; no human designer/maintainer approval gate remains.
- **Delegated product/design decision: ACCEPT.** Under the user's explicit delegation, the FileSelect composition, public API, cumulative capacity behavior, callback contract, localization, accessibility and visual/responsive direction are accepted for Bluent v3. This decision is recorded in the canonical audit report/design contract and PR.
- Evidence: full Release suite 363/363; focused FileSelect tests 23/23; Release build 0 warnings/errors; docs contract 0 findings; Skill contract 6 files / 0 errors; 277 Markdown files checked; Component Lab 4/4. Prior implementation/audit commits had 11/11 hosted workflows green; each newer PR head must pass its own exact-head CI.
- Windows 11 + Edge native-picker/keyboard smoke and High Contrast Black spot-check passed, with original OS settings restored. NVDA 2026.3.0.58174 Speech Viewer on Dev01 / Windows 11 / Edge 158.0.4370.45 passed scoped FileSelect transcript scenarios: empty-state trigger, single selection/removal, atomic four-file overflow rejection at MaxFiles=3, valid three-file selection and removal/capacity recovery. JSON evidence: docs/v3/quality/evidence/BLUENT-FILESELECT-NVDA-EDGE-2026-12-01.json.
- Narrator and VoiceOver are not separate acceptance gates. No cross-reader parity, macOS/Linux native picker, exhaustive platform parity, consuming-endpoint upload security or full WCAG certification is claimed; these are scope boundaries, not pending user actions or human approvals.
- Penpot Page 66 was reviewed (209 text nodes; zero geometry overflow). Existing AI REVIEWED · V3 PROPOSAL badges are historical provenance; the delegated ACCEPT decision is operative. Penpot MCP was unavailable during this final decision update; no claim is made that the archival badges were edited.
- Keep M31 and v3 branch isolation. No Dev/main/2.x changes, package publication, release or deployment.

### 2026-12-21 continuation update — docs/evidence only

- Current `bluent-v3` ancestry confirms #418 closed and PR #575 merged on 2026-11-29. D1–D5 decisions and the opt-in `[data-bui-v3-tokens]` bridge are complete. This is not automatic migration of every component; broader consumer adoption remains separate under #424. Label consumes D1 primary/disabled aliases with fallbacks; TextField and Link still use legacy Fluent variables; Checkbox/Switch/RadioGroup/NumericField/SelectField/Slider retain their current source roles; Badge Danger remains a family-owned gap because general Danger text foreground is deliberately excluded.
- TextField #432’s core 28-state design/API decision was accepted by delegated review on 2026-11-14. DRAFT stamps on Penpot pages 17–20 belong to visual/contrast studies and do not mean the core task design decision is pending. Filled consumer-host contrast and spoken AT/OS IME remain unverified.
- Slider’s `aria-describedby` reassessment is recorded in `docs/v3/quality/evidence/BLUENT-SLIDER-ARIA-DESCRIPTION-STANDARDS-CROSSWALK-2026-12-21.md`. Correct UIA property to inspect is `FullDescription` (30159), not `HelpText` (30013); old native data did not capture it. No source change is justified before the native Windows retest.
- Refreshed the 18-family audit JSON/Markdown and the relevant family component references/Skills to distinguish merged foundation from consumer migration. Added Slider crosswalk and updated TextField placeholder integration checkpoint. Product source/API is untouched.
- Local validations: audit checker PASS (18 families; 5 verified-scoped, 13 evidence/approval gaps, 0 proven implementation gaps); docs contract PASS; Skills contract PASS (8 reviewed files, 0 errors); consumer Skill coverage PASS (58 families / 67 routes); Markdown links PASS (682 files); `git diff --check` PASS; all audit evidence paths exist.
- Before committing/pushing: inspect current diff, commit on `v3/issue-552-fluent-parity-audit-rebuild`, push to `origin`, then run all exact-head PR #741 Actions. Update PR/Issue #552 comment only after new CI has completed. Keep PR Draft and #552 In progress; Epic #416 remains Backlog. No merge, package/release, deployment, stable/main/dev or archive-branch changes.

## 2026-11-29 Issue #418 — Foundation completion & closure-readiness PR

- Branch: `v3/issue-418-completion` (from `origin/bluent-v3` at `a7bbeaf5`); PR targeting `bluent-v3` is open, non-draft, and ready for maintainer sign-off. GitHub Project #5 Status: **Review** (not Done; no merge/publish/deployment; `Dev`/`main`/`2.x` untouched).
- Canonical record: `docs/v3/tokens/ISSUE418-COMPLETION-READINESS-2026-11-29.md`; Skill `.agents/skills/bluent-v3-foundations/SKILL.md`.
- D1–D5 contracts finalized: 9 `bluent.color.*` + 3 semantic text roles + 40 Dark brand foreground values (`>= 4.6:1`, min `4.6001:1`) + Focus Option A locked inside opt-in `[data-bui-v3-tokens]` (`_v3-token-contract.scss`); legacy `--color*` themes untouched (zero regressions for Components 01–14 `#428–#441`).
- Penpot (`b64f6665-c9ab-80b5-8008-c4ac99d9d000`, rev `927`): Pages 45, 52, 53, 54, and 55 (7 boards) reconciled, PNG-inspected, and marked `AI REVIEWED · READY FOR SIGN-OFF`; live TokenSet audit **1,285/1,285 PASS**.
- Verification: Release build `-warnaserror` **0 warnings / 0 errors**; `.NET` suite **317/317 PASS**; `#418` Python suites **105/105 PASS**; generators `--check` PASS; docs/skills/links PASS; real-browser Popover D5 `Accessibility.getFullAXTree` + live refresh + keyboard `Enter`/`Escape` **83/83 per cell (332/332 total)** across Chrome/Edge × WebAssembly/Published InteractiveServer. Native Safari.app was not run locally (`MacBook` MCP `401 Unauthorized`; Playwright WebKit CI remains the automated WebKit lane).
- Remaining non-automatable human/native OS gates (spoken AT, physical keyboard, custom Windows Contrast Themes, native Safari.app, OS Persian IME) are explicitly transferred to `#427`, `#457`, and `#459`.

## 2026-11-29 OtpField #441 — completed and merged

- Actual Project #5 Status: **Review**; task branch v3/issue-441-otpfield from origin/bluent-v3 (b2aba2a1). PR targeting bluent-v3 is open, unmerged, and unreleased. No stable/released branch or 2.x package has been changed.
- Canonical docs: docs/components/otp-field.md and docs/v3/components/otp-field.md; design/API contract docs/v3/design/OTPFIELD-DESIGN-AND-API-CONTRACT.md; migration M28; task Skill .agents/skills/bluent-v3-otpfield/SKILL.md. Penpot source: owned **Bluent v3 Design System** (b64f6665-c9ab-80b5-8008-c4ac99d9d000), Page **64 · OtpField · Fluent design decision & contract · #441** (3df8c534-8deb-803d-8009-04b6e8619709), boards 3df8c534-8deb-803d-8009-04b6e898f5ca, 3df8c534-8deb-803d-8009-04b6f85861c4, 3df8c534-8deb-803d-8009-04b6fbcc0b49 (**AI REVIEWED · V3 PROPOSAL**).
- API & behavior: preserves Length (4), Password (false), AutoSubmit (false) and BluentFieldComponentBase<string?> (documenting StartAddon/EndAddon as not visually rendered); unified EffectiveLength = Math.Max(1, Length); localized ARIA (IStringLocalizer<OtpFieldResources> for en and fa-IR) with caller aria-label/aria-labelledby precedence; ASCII/Persian/Arabic-Indic digit normalization preserving leading zeros; single-owner Blazor JS interop (data-otp-managed="blazor") with explicit sync()/dispose() and zero synthetic init events; single-event keyboard/paste (Home/End/Backspace/Delete/arrows); responsive 320px 4/6/8-digit layout, Light/Dark, disabled/invalid, forced-colors, and prefers-reduced-motion using component-local shipped CSS variables only (0 --bui-v3-* draft aliases).
- Verification: local Release builds for Bluent.UI, Demo.Pages and Demo.SSR **0 warnings / 0 errors**; .NET suite **317/317**; OtpField Chrome/Edge × WebAssembly/InteractiveServer **22/22 per cell (84/84)** on the review-fix source; Docs Contract **0 findings**, Skill Contract **6/6**, consumer routes **67**, Markdown links **266 files**. Final exact-head GitHub Actions on `bb0785f88599f9c9aab8fbcdbfe96b962bb82568`: **13/13 workflows succeeded**; Real Compatibility Browsers **30/30**, Real Browser Lab **4/4**, Component Lab **4/4**, Interaction Source **5/5**, Button Runtime **1/1**, Baseline **2/2**, Firefox/WebKit portal labs passed. Evidence retained under docs/v3/quality/evidence/BLUENT-OTPFIELD-*-2026-11-29/. Forced-colors browser emulation separately verifies the active media query and `CanvasText` border mapping alongside reduced-motion behavior. Native Windows 11 High Contrast was enabled via the OS API and visually checked against the live OtpField probe (cell boundaries and focused-cell cue visible); the original OS setting was restored (`HighContrast=false`, `Flags=126`). With Narrator launched, the 119-node native Windows UIA tree exposed OTP group/digit names and disabled states correctly. Actual spoken Narrator output was not captured/listened to; NVDA/VoiceOver and native OS clipboard/autofill remain unverified. [PR #572](https://github.com/vrassouli/Bluent/pull/572) squash-merged only into `bluent-v3` at `573d424fdda909f652525128f38ab88555430ae7`; Issue #441 closed as completed; GitHub Project #5 Status **Done**. No stable Dev/main/2.x code, package publication, release or deployment changed. Penpot Page 64 was exported and visually inspected across all three boards: **174 text nodes, zero out-of-board text bounds**, 34px single-line titles and aligned subtitle baselines. Boards remain **AI REVIEWED · V3 PROPOSAL**; this is delegated engineering/visual review, not separate human/third-party design approval.
## 2026-11-28 MaskedField #440 — ready for review

- Actual Project #5 Status: **Review**; task branch `v3/issue-440-maskedfield` from `bluent-v3`. PR [#571](https://github.com/vrassouli/Bluent/pull/571) is Ready for review against `bluent-v3` at exact head `7068664250ec4c19a8b25b02a40a1614a2393d71`; it is open, unmerged and unreleased. No stable/released branch or package has been changed.
- Canonical docs: docs/v3/components/masked-field.md; design/API contract docs/v3/design/MASKEDFIELD-DESIGN-AND-API-CONTRACT.md; migration M27; task Skill .agents/skills/bluent-v3-maskedfield/SKILL.md. Penpot source: owned Bluent v3 Design System, page 63, boards 72d836a2-c8f7-8026-8009-03f9f05794e5 / 72d836a2-c8f7-8026-8009-03f9f414a05e / 72d836a2-c8f7-8026-8009-03f9f41c454a. Boards are AI REVIEWED proposals, not separate human approval.
- API behavior: formatted string Value; bounded mask grammar; inherited BindValueEvent now effective (onchange default, explicit oninput); DateField/TimeField propagation; caret/literal/paste/selection handling and explicit digit conversion. TextField legacy JS selection helper signature is retained and separately browser-tested.
- Verification: full Release solution tests **306/306**; focused MaskedField tests **32/32**; Bluent.UI and Demo.Pages Release builds **0 warnings / 0 errors**; ESM/Global JS build; docs contract 0 findings; Markdown links checked in 264 files. Exact-head CI on `7068664250ec4c19a8b25b02a40a1614a2393d71`: Component Lab **4/4**, Real Browser Lab **30/30 + de-DE/fa-IR 2/2**, Compatibility Browser **4/4**, Popover **5/5**, Release/five-package quality, Docs, Skills, package boundary, Interaction Source, Public Component Census, Button Runtime, Firefox and WebKit all passed; all PR checks green.
- Evidence JSON/PNG: `docs/v3/quality/evidence/BLUENT-MASKEDFIELD-*`. Penpot page 63 and its boards are AI REVIEWED design proposals, not independent human sign-off. Native OS contrast, spoken screen-reader and OS IME acceptance are not claimed. Project #5 remains Review while PR #571 awaits maintainer acceptance; do not mark Done before accepted merge into `bluent-v3`.
- Original developer SSR process PID 31128 on port 5186 was preserved; all MaskedField SSR QA used isolated temporary source/build roots and verified run-owned cleanup.
## 2026-11-28 TimeField #439 — ready for review

Issue [#439](https://github.com/vrassouli/Bluent/issues/439) is in **Review** in the physical GitHub Project #5 Status field. PR [#570](https://github.com/vrassouli/Bluent/pull/570) is ready for review against `bluent-v3` on isolated branch `v3/issue-439-timefield`. It is not merged or released. The task branch is based directly on `origin/bluent-v3` at DateField #438 merge `3107b0396c0213319e5ca68957d27de0a3e3dd06`; the divergent local `bluent-v3` branch was not reset or rewritten.

- Typed TimeField parser/formatter supports `TimeOnly`, `DateTime`, and `TimeSpan` plus nullable forms. Clock values use 24-hour zero-padded `HH:mm[:ss]` and the Culture time separator; elapsed durations use an invariant optional-day prefix and preserve negative values. DateTime edits retain calendar date and Kind. Inherited `BindValueEvent` reaches MaskedField through the shared cascade contract.
- Focused parser, typed-pipeline and HtmlRenderer suites: **56/56**. Full Release solution suite: **275/275**, zero failures and zero skipped. Bluent.UI and Demo.Pages Release builds with warnings as errors: **0 warnings / 0 errors**.
- Current-source Chrome/Edge × WebAssembly/production-published InteractiveServer: **80/80** (20 per cell), including accessible name, invalid state, combined help/error description, exclusive invalid styling and responsive/culture/binding semantics. Shared Component Lab specimen: **580/580** across Chrome and Edge.
- Native Windows 11 Pro build 28000 / Edge 158 High Contrast Black: **20/20**, native forced-colors active at page load, **16.29:1** measured text/field-edge contrast, original OS flags and scheme restored exactly. Windows Narrator Speech Recap captured five value types/locales and the required-error utterance. This is scoped evidence, not full physical-keyboard, multi-reader or WCAG certification.
- Docs contracts: 0 findings; docs tests 22/22; Skills tests 6/6; Component Lab acceptance 12/12; Markdown link scan previously passed 261 files. New review record: `docs/v3/quality/evidence/BLUENT-TIMEFIELD-DESIGN-REVIEW-AND-PARITY-2026-11-28.md`.
- Owned Penpot source: **Bluent v3 Design System**, file `b64f6665-c9ab-80b5-8008-c4ac99d9d000`, page 62 `e9bc1d7c-fd28-80dc-8009-038ef99e5d8a`; three editable boards have been visually inspected and received a delegated AI design/API review. Board names/badges now read **AI REVIEWED**; saved version: `TimeField #439 · AI design review · 2026-11-28`. The qualitative crosswalk is recorded; no pixel-diff baseline or separate human/third-party approval is claimed.
- Exact-head GitHub Actions passed **12/12 workflows** on source head `94ef1ad00d76653b2897ba580dc40a3657840a3f`. The documentation-only closeout commit requires a new exact-head CI check.
- No stable Dev/main or v2.x branch, package, release or deployment changed. Do not close #439 or mark it Done before PR acceptance and merge into `bluent-v3`.


# Bluent Handoff

This file is the operational entry point for continuing the current Bluent work with Codex or another coding agent.
## 2026-11-28 DateField #438 — in Review

- Actual Project #5 Status: **Review**; PR [#569](https://github.com/vrassouli/Bluent/pull/569) is open and Ready for maintainer review against `bluent-v3`. Task branch: `v3/issue-438-datefield`; exact head: `895814f286048a4de306c0758bbd0d0453458b5e`; hosted exact-head CI: **13/13 workflows succeeded**, including Compatibility Browsers 32/32 jobs.
- Release solution build (warnings as errors): 0 warnings/errors; full .NET Release tests 219/219; focused calendar semantics 8/8.
- Dedicated DateField Chrome/WebAssembly 41/41 and production-published InteractiveServer 41/41 (82/82); Component Lab source contract 18/18; live Chrome/WebAssembly Component Lab 290/290; browser cleanup 11 owned/0 remaining; acceptance regression 12/12; Docs 0 findings; Skills 6 files/0 errors; Markdown links 257 files.
- Eight live DateField Lab cards cover all three modes, four supported value/nullability shapes, size tiers, both addon slots, input timing, bounds, DateClass, parsing feedback, disabled and native attributes. The full public API and capability-to-evidence map is `docs/v3/quality/evidence/BLUENT-DATEFIELD-PUBLIC-API-COVERAGE-2026-11-28.md`.
- Penpot page 61 (three boards), source/API, parser/range, focus/Popover, migration and runtime parity received agent self-review. No concrete implementation blocker was found. This is a technical self-review, not independent human approval.
- Product-context screenshot metadata and SHA-256 are in `docs/v3/quality/evidence/BLUENT-DATEFIELD-PRODUCT-CONTEXT-2026-11-28.md`. Narrator/Chrome spoke field label/value, the non-modal popup/grid, Escape close and focus-restored trigger, and ArrowRight from 18 to 19 October. Windows UIA confirmed Right/Down/Left/Up focus 18→19→26→25→18. NVDA and VoiceOver were not run; do not claim cross-screen-reader certification.
- Native Windows High Contrast Black/White visual checks passed previously with settings restored. Browser emulation is recorded separately. `/components/fields` still has an unrelated NumericField<float> rendering defect; DateField's own fixtures and `/component-lab` were used.
- Keep the issue **Review**, not Done; PR remains unmerged. No Dev/main/2.x code, package, release or deployment was changed. Do not mark Done until the PR is accepted and merged into `bluent-v3`.
- Next component by sequence: #439 TimeField (12/66), after #438 is accepted/merged.

## Active v3 foundation gate — #418 Design Tokens (refreshed 2026-11-24)

- Dedicated branch: `v3/issue-418-design-tokens`; PR [#500](https://github.com/vrassouli/Bluent/pull/500) targets `bluent-v3`, remains OPEN/unmerged, merge state CLEAN, and has no formal approval decision. Previous verified pushed baseline before the Native UIA evidence update: `811c376633fbb339d828d37e57572eb829d4753d`; its exact-head GitHub Actions completed **13/13 successfully**. The newly committed evidence update requires fresh exact-head CI after push. Exact-head GitHub Actions: **13/13 workflows completed successfully**, with zero failures or active jobs. `gh pr checks 500` is green. Working tree was clean at this checkpoint before the documentation refresh.
- The owned-browser cleanup fix is bounded to 8 seconds, scoped to the probe's unique temporary profile path, and performs a fresh post-loop process inventory. The Label Info probe waits for the visible surface, `aria-expanded=true`, and actual focus on the Info surface before evaluating its existing focus/no-trap assertions. Regression guards prevent removing those readiness/cleanup requirements.
- Latest Label Info evidence: Chrome/Edge × en-US/fa-IR **72/72 assertions** locally; all four hosted Label Info jobs pass on exact head. The Edge/WASM alpha-host probe also passed **1,179/1,179** locally; latest exact-head CI is green. Alpha-host Chrome passed 80/80 with zero owned-profile leftovers; cleanup regression **24/24**.
- Other focused local checks: Label contract 11/11; Popover JS bundle 26/26; Native HC evidence guard 7/7; #418 review contract 22/22; validation-text contrast tests 10/10; token-preview contrast 15/15 locally and on exact-head hosted Token Contract CI; generator `--check`; docs contract 0 findings; Markdown link scan 244 files; `git diff --check`.
- Contrast boundaries: **60/60** formal neutral-base text pairs across 10 brands × Light/Dark × Neutral Background 1/2/3 pass 4.5:1 (minimum 5.2036:1). The separate 2,180-pair opaque-host diagnostic is mixed (834 pass; 26 surfaces pass in every theme, 51 fail in every theme, 32 mixed); it is not a universal-compliance result. Sixteen non-opaque/alpha surfaces are excluded from simple arithmetic. `semantic.text.validation` remains review-only and outside the 17-role schema/public allow-list.
- The 40 Dark foreground values meet the 4.6:1 preview target on opaque Dark NeutralBackground1 (minimum 4.6001:1), but exact values and aliases are not approved. The 46-role taxonomy is 16 source / 17 semantic / 13 component roles.
- Acceptance review aid: [#418 acceptance-review board (DRAFT)](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc?node-id=132-2), page 14:2, frame 132:2 (1540 × 1769; 7 sections; 76 editable text nodes).
- Semantic scope register: [17-role evidence and scope register (DRAFT)](https://www.figma.com/design/JfxkDgSbNr8W0ppUZPQPHc?node-id=134-12), same page 14:2, frame 134:12 (1540 × 2463; 17 role instances, one shared row component, 127 editable text nodes). Inventory: 3 first-wave candidates, 2 restricted roles, 12 deferred roles. Each row records consumer evidence, bounded scope and open gate. It is review context only—not public allow-list approval. Both Figma frames were created as an independent fallback when Penpot was frozen; neither replaces canonical Penpot sign-off. The Penpot connection has since been re-established, but no page 45/55 approval or board status change has been made.
- Canonical editable design remains **Bluent v3 Design System**, Penpot file `b64f6665-c9ab-80b5-8008-c4ac99d9d000`. Page 45 remains DRAFT with its principal contrast board REVIEW REQUIRED; page 55 remains DRAFT. Pages 52–54 describe selected prototypes only.
- Selected engineering directions remain prototype-only: token vocabulary Option B; same-painted-host Focus metadata Option A; Dialog/Popover ownership Option A. Do not consume draft `--bui-v3-*` aliases in product CSS or treat prototype Focus/Portal/Dialog API inventories as approved public contracts.
- **Still open:** final public semantic-token allow-list and production alias names; public Focus/Portal/Dialog type/member contract; broader native Windows Contrast Themes coverage (including High Contrast Black and user-defined schemes); UI Automation and spoken Narrator/NVDA/VoiceOver acceptance; physical-keyboard coverage; native Safari.app/SafariDriver; Persian OS IME composition/caret/selection and cross-platform font metrics.
- Native Windows HC prototype evidence (2026-11-23): Windows 11 Pro build 28000 / Edge 158.0.4370.33 / High Contrast White only. The original OS flags/scheme were restored. Dialog semantics and a limited Tab/Shift+Tab/Escape/focus-return path were recorded; Popover trigger relations were recorded, but its surface had no explicit role and a transparent own background. Input was CDP-dispatched, not physical hardware; no UI Automation or spoken AT output was captured. See `docs/v3/quality/evidence/BLUENT-ISSUE418-DIALOG-POPOVER-WINDOWS-HC-2026-11-23.md` and its JSON/PNG companion.
- Native Windows HC / UIA evidence (2026-11-24): the published InteractiveServer Dialog/Popover fixture was run on Windows 11 Pro build 28000 / Edge 158.0.4370.33 with native High Contrast White. Windows reported forced-colors: active and prefers-contrast: more. UIA exposed the named Dialog window, heading, invokable Close modal button, Popover content Group/Text and named trigger. Synthetic OS Tab focused Close modal; Shift+Tab focused Last focusable; Escape closed the Dialog and returned focus to its trigger. Popover surface had computed opaque background rgb(255, 250, 239) in this run, but no explicit role; aria-haspopup was absent. Native flags were restored exactly (126), and owned Edge processes remaining=0. Evidence JSON/MD and two SHA-256-pinned PNGs are under docs/v3/quality/evidence/BLUENT-ISSUE418-DIALOG-POPOVER-WINDOWS-UIA-2026-11-24*; fail-closed regression 12/12.
- At this 2026-11-24 checkpoint, Project #5 showed #418 **In progress** and #438 DateField **Backlog**. DateField began later under its own branch; see the #438 handoff above. Do not merge PR #500, activate production CSS, change stable Dev/main, publish NuGet packages, release or deploy as part of #418.
- Dated detail: `docs/v3/tokens/ISSUE418-ACCEPTANCE-CHECKPOINT-2026-11-24.md`; prior detail: `docs/v3/tokens/ISSUE418-ACCEPTANCE-CHECKPOINT-2026-11-23.md`; DateField downstream dependency audit: `docs/v3/tokens/DATEFIELD-FOUNDATION-DEPENDENCY-AUDIT.md`.
### 2026-11-20 — #418 Dark-matrix flake correction (local, pre-push)

The current working tree fixes two observed probe defects: (1) it no longer changes data-bui-theme directly in the DOM, and (2) after hosted Chrome/Server timed out on the component id click, it now finds and clicks the actual native button by its Switch-to-Light/Dark label, reads the rendered data-bui-theme as source of truth, and waits for the Blazor DOM update. It verifies the computed Dark surface/brand/direction, checks Word's opposite AlternateScope mode, and restores Light through the native button. Local Dev01 results: Chrome/Server **1178/1178**, Chrome/WASM **1179/1179**, Edge/Server **1178/1178**, Edge/WASM **1179/1179**; focused Python regressions **61/61**; Release solution build **0 warnings / 0 errors**; solution tests **188/188**; v3 docs contract **0 findings**; Skills contract **0 errors**; Markdown links **238 files**. Exact command/evidence and limits are in docs/v3/quality/evidence/BLUENT-418-DARK-MATRIX-LOCAL-20261120.md.

**Not yet verified:** pushed HEAD and its exact-head GitHub Actions, final Penpot/page-45 and page-55 approval, public token/API allow-list, native Windows Contrast Themes, spoken AT, native Safari and Persian OS IME/caret. The native-button follow-up is locally verified in Chrome/Edge × InteractiveServer/WASM; push it and check exact-head Actions before proceeding. Keep #418 In progress and do not merge PR #500 until the remaining acceptance gates are resolved. #438 remains Backlog; no DateField implementation has started.

### 2026-11-21 — #418 source namespace taxonomy review follow-up

The `bluent.color.*` vs `bluent.source.*` distinction now has an explicit classification rule in `docs/v3/tokens/FOUNDATION-REVIEW-DECISIONS.md` and a fixed 9/7 name-to-CSS allow-list in `scripts/quality/test_v3_issue418_review_contract.py`. Local validation: #418 review contract 22/22, token contrast 13/13, token generator `--check`, 360-pair source contrast audit, docs contract 0 findings, Markdown links 239 files. This is documentation/contract hardening only: no schema, preview CSS, product CSS, public token or API promotion. Current dated checkpoint: `docs/v3/tokens/ISSUE418-ACCEPTANCE-CHECKPOINT-2026-11-21.md`. Keep #418 In progress and PR #500 open/unmerged until fresh exact-head CI and the remaining design/native/public-contract gates are accepted.


### 2026-11-23 — #418 validation-text host boundary follow-up

The existing `.validation-message` → `--colorPaletteRedForeground1` mapping remains unchanged. The neutral-base audit passes 60/60 brand/mode/surface pairs (minimum 5.2036:1); an exhaustive 2,180-pair host diagnostic finds 834 passing pairs; 26 surfaces pass in every theme, 51 fail in every theme and 32 are mixed. Brand Background is 0/20 (minimum 1.0027:1), Neutral Background Inverted is 0/20 (minimum 2.4877:1), and Palette Red Background 2 is 0/20 (minimum 3.5017:1); 16 non-opaque/alpha backgrounds are excluded pending compositing evidence. Diagnostic failures are deliberately not counted as neutral-base failures; they establish that the current color is not universal on arbitrary hosts. `semantic.text.validation` remains review-only, outside the 17-role schema/public allow-list. Local tests: validation audit 10/10; #418 review contract 22/22. See `docs/v3/tokens/ISSUE418-ACCEPTANCE-CHECKPOINT-2026-11-23.md`. Fresh exact-head CI is required after push. At this 2026-11-23 checkpoint, #438 DateField remained Backlog and untouched; it began later under the separate task branch described above.



## Completed objective — Issue #406

Issue [#406](https://github.com/vrassouli/Bluent/issues/406) was completed and closed on 2026-08-30 through merged [PR #407](https://github.com/vrassouli/Bluent/pull/407). The following scope and validation notes are retained as historical context; they are separate from the current v3 DateField work.

The skill must stay retrieval-oriented and Bluent-first. Canonical component/task documentation remains authoritative; `.agents/skills/bluent/` routes consumers to the minimum relevant references instead of duplicating a monolithic API catalog.

## Historical branch and tracking

- Base branch: `Dev`
- Active branch: `docs/issue-406-consumer-skill`
- Active issue: [#406](https://github.com/vrassouli/Bluent/issues/406)
- Draft pull request: [#407](https://github.com/vrassouli/Bluent/pull/407)
- Product/API gap backlog discovered during #406: [#411](https://github.com/vrassouli/Bluent/issues/411)
- PR #407 is merged and #406 is closed; this completed consumer-skill effort is separate from the current v3 DateField task.

## Original read-first list

1. `AGENTS.md`
2. `.bluent/PROJECT.md`
3. this file
4. `.bluent/QUALITY.md`
5. Issue #406
6. PR #407
7. `.agents/skills/bluent/SKILL.md`
8. `.agents/skills/bluent/COMPONENT-INDEX.md`
9. `docs/components/inventory.md`
10. `docs/ai/bluent-consumer-skill-dogfood.md`
11. `docs/compatibility/hosting-and-render-modes.md`

## Completed #406 State

- `.agents/skills/bluent/SKILL.md` is a compact Bluent-first router with version-awareness and no independent API encyclopedia.
- `COMPONENT-INDEX.md`, `DECISION-GUIDE.md`, foundation references, and pattern references provide targeted retrieval.
- The old root `Skills.md` monolithic catalog is retired in favor of a compatibility pointer.
- Current source reconciliation identifies 57 `Bluent.UI` consumer component families; all 57 have source-verified canonical references.
- Optional-package public types are grouped into consumer retrieval families rather than one route per CLR helper/configuration type:
  - Charts: `Chart composition`, `Gauge`;
  - Diagrams: `Diagram / DrawingCanvas`, `Basic shapes`;
  - Utilities: `AppBusyIndicator`, `Hierarchy`, `MdiTab`, `ToolbarButtons`.
- Total maintained consumer retrieval coverage is 65/65 source verified. Dialog retains separately recorded runtime verification.
- `docs/components/consumer-api-surface.md` classifies service/container/helper/configuration APIs separately from ordinary component families.
- `Containers` is explicitly classified as shared consumer infrastructure rather than an ordinary component family.
- `docs/README.md`, `docs/components/README.md`, `docs/components/inventory.md`, `.agents/skills/bluent/COMPONENT-INDEX.md`, and `llms.txt` are aligned to the 65-family retrieval model.
- `scripts/quality/check_consumer_skill.py` derives the main-UI `*Component` source surface and validates inventory/index/skill drift; Quality CI runs it.
- `docs/ai/bluent-consumer-skill-dogfood.md` maps all required #406 consumer scenarios to canonical evidence.
- New standalone dogfood tasks cover Tree selection/DnD contracts and Utilities busy-indicator setup in `samples/Bluent.TaskExamples`.
- `Bluent.TaskExamples` now references `Bluent.UI.Utilities`, imports its public consumer namespaces, and calls `AddBluentUtilities()`.
- Product/API/runtime/accessibility defects found during verification are recorded in #411 rather than silently fixed inside #406.

## Historical validation state

Repository Quality CI is the authoritative current-head gate. It performs:

- solution restore;
- zero-warning Release build with `-warnaserror`;
- canonical TaskExamples compilation plus the existing DrawerContent collision negative control;
- consumer-skill source/inventory/index drift validation;
- solution tests;
- release tooling tests;
- packing and validation of the five public NuGet packages;
- local Markdown link checks;
- workflow YAML parsing;
- focused rendered accessibility checks;
- changed-line whitespace checks.

A previous run caught the first Tree dogfood sample using bare values for the `object`-typed `TreeItem.Data` parameter. The sample was corrected to bind explicit backing objects. That was a sample error, not a Bluent product defect.

Existing browser evidence in `docs/compatibility/hosting-and-render-modes.md` already verifies representative Drawer, Popover, Tooltip, Chart, Diagram, navigation, disposal, and overlay behavior across Interactive Server, Interactive WebAssembly, and the observed Interactive Auto renderer, with static-SSR limits documented separately. Reuse only the exact scope of that evidence; do not generalize it to every component.

## Product Gaps

Use [Issue #411](https://github.com/vrassouli/Bluent/issues/411) as the umbrella backlog for concrete product/API/runtime/accessibility gaps discovered during #406.

Examples already tracked include form-control semantics, Slider/RangeSlider keyboard/ARIA gaps, MessageBar state synchronization, DockBar disposal, DataPager query naming, non-reactive MediaQuery behavior, Chart/Gauge dynamic configuration gaps, Diagram drag/shape update gaps, MDI lifecycle/parameter side effects, and Hierarchy case/localization/accessibility concerns.

When another meaningful product gap is found:

1. document current verified behavior in the canonical #406 reference;
2. append the defect/gap to #411;
3. do not silently redesign/fix the public product API inside #406 unless separately approved.

Documentation typos, broken links, and skill-routing drift should be fixed directly in #406 rather than added to #411.

## Remaining #406 Work

1. Get the final current-head Quality and Release-package workflows green after the latest dogfood/link/state changes.
2. Reconcile canonical component pages with existing runtime evidence where it directly applies; leave stronger untested behavior explicitly unverified.
3. Spot-check the remaining public service/helper/configuration classification

## Dialog #459 — completed and merged (2026-12-07)

- Canonical execution host was Dev01 only. PR #604 was squash-merged into bluent-v3 as 832278366c06a4220aa40ce784ace1bd71d48d2a, from tested head 90116ff5b10c5d143cb0efee47b24df1413332ba.
- GitHub Issue #459 is Closed/Completed and Project #5 Status is Done. Epic #416's Dialog line is checked; the Epic remains open. Issue #421 remains open for its separate exhaustive demo/coverage work.
- Local task branch was deleted after merge; Dev01 is on clean bluent-v3. The remote task branch was deleted by GitHub after merge. No VHD-PC4 use, no Dev/main/2.x changes, no package/release/deployment.
- Release tests 476/476; full Solution and Bluent.UI/Demo Release builds 0 warnings/errors; public inventory 66/66; docs 0 findings; Skills 7 files/0 errors; 327 Markdown links; TypeScript bundle builds; Popover/interaction tests 26 + 36 + 5 all passed.
- Exact-head CI: 13/13 workflows, 36/36 compatibility jobs, zero failures; four Dialog cells (Chrome/Edge × WebAssembly/InteractiveServer) each 31/31.
- Native High Contrast Black verified; six keyboard events used DevTools, not physical hardware. Narrator Speech Recap partial; NVDA/VoiceOver and full spoken reading remain unverified.

## 2026-12-12 — Overflow #472 implementation checkpoint

- Project #5 Status: In progress. Work is isolated on v3/issue-472-overflow, based on bluent-v3; no Dev/main/stable/v2.x branch changes.
- Scope exception for #472 only is documented in #552 and #472. The public abstract base and existing consumer APIs are preserved; no standalone Overflow element or new public variant was introduced.
- Editable design/API/lifecycle/accessibility proposal: Figma working file page 0:1, boards 413:204, 413:236, 413:268; the Starter page limit prevented a new page. This is an engineering proposal, not independent human designer sign-off.
- Internal fix: owned ResizeObserver and MutationObserver are disconnected during JS disposal; .NET invokes JS cleanup before releasing the JS proxy and module.
- Validation: full Release solution build 0 warnings/errors; full Release tests 568/568; lifecycle Python 5/5; .NET interop 1/1; ESM/global build and shipped bundle parity; docs/Skills/Markdown/inventory checks pass. Four browser/runtime cells (Chrome/Edge × WASM/production InteractiveServer) each pass 24/24, with JSON/screenshots checked in. Draft PR #625 targets bluent-v3; exact-head hosted CI is running and technical review remains open.
- Canonical records: docs/v3/components/overflow.md, design/API contract, API inventory, M60 migration entry, evidence README and .agents/skills/bluent-v3-overflow/SKILL.md.

## 2026-12-12 — Toolbar #473 in progress

Continue only on v3/issue-473-toolbar from bluent-v3. The one-issue exception is recorded in #473/#552; do not resume adjacent queue work. Project #5 Status is In progress.

Read docs/v3/components/toolbar.md, docs/v3/design/TOOLBAR-DESIGN-AND-API-CONTRACT.md, docs/v3/design/TOOLBAR-API-ASSET-INVENTORY.md, .agents/skills/bluent-v3-toolbar/SKILL.md and docs/v3/quality/evidence/issue-473/README.md.

Current code adds host semantics and Toolbar-root-scoped roving focus, preserves public API, adds MenuLabel accessible-name fallback for icon-only primary actions and axis-correct divider output. Continue with evidence-log validation commands, Chrome/Edge × WebAssembly/production InteractiveServer probes, inspect Overflow focus repair, exact-head hosted CI and technical/design parity review. Keep boards DRAFT until review is completed. All PRs target bluent-v3; never merge or publish to stable 2.x.

### Toolbar #473 browser evidence update — 2026-12-12

The final CDP runtime matrix now passes Chrome/Edge × WebAssembly/production-published InteractiveServer, 74/74 assertions across four report files under docs/v3/quality/evidence/issue-473/. Both Server cells include SignalR HTTP 101. Probe asserts the visible MenuList item order (hidden primary items remain in the portal DOM but are not keyboard navigable). All QA-owned browser processes were cleaned up. Continue with complete solution validation, docs/API inventory, diff review and exact-head hosted PR CI. Native Windows Contrast Themes, spoken AT, pixel-diff and independent human designer acceptance are not claimed; keep Figma boards DRAFT.

### Toolbar #473 — final composability/browser update

Toolbar inside a parent Popover is now a first-class regression scenario. Its own keyboard navigation remains active because popup exclusion is relative to the Toolbar root; only a popup contained inside this Toolbar blocks its handler. If a focused item becomes disabled/hidden, focus repairs to the next visible source-order item. The current final matrix passes 86/86: Chrome/Edge × WebAssembly/production InteractiveServer, 21 assertions per WASM cell and 22 per Server cell. All four JSON reports are current; both Server cells record SignalR 101. Re-run the complete Release solution build/test, docs/Skill/API inventory and final diff review before commit/PR.

### Toolbar #473 — final 94/94 browser evidence

Final matrix completed: Chrome/Edge × WebAssembly/production InteractiveServer passed 94/94 assertions (23 per WASM run, 24 per Server run). Both Server cells include SignalR 101. Nested Popover checks now align with its detached-surface contract: preserve native portal Tab order and do not imply a focus trap; verify ancestor visibility restores exactly one Toolbar roving tab stop and arrow navigation works after focusing inside. Disabled focus repair, overflow transfer/focus repair, nested menus and zero-error runtime are covered. All QA-owned browser processes cleaned up. Full solution build/test and exact-head PR CI remain.

### Toolbar #473 — public CLR baseline preserved

The hosted Public Component Census found the public DisposeAsync() override was a declared-method drift. It is now an explicit IAsyncDisposable.DisposeAsync() re-map that retains JS-module cleanup and calls the inherited base disposal without adding a new public declared method. The local frozen CLR gate now passes (140 public types, 8 shared bases, 827 declared component properties). Full Release build/tests and Chrome/Edge × WASM/production InteractiveServer matrix were rerun: 574/574 tests, 0 build warnings/errors, 94/94 browser assertions; both Server cells SignalR 101.

### Toolbar #473 — MenuList compatibility follow-up

Restored the stable Toolbar demo dropdown name Open menu because the shared MenuList consumer runtime probe uses it to find the Toolbar consumer. The icon now matches the label (FolderOpen). Updated the Toolbar CDP probe accordingly. Local Chrome/Edge × WASM/production Server MenuList consumer matrix passes 96/96 (24 per cell); Toolbar matrix passes 94/94 (23 per WASM, 24 per Server). No MenuList component code changed.

## 2026-12-15 ToolbarButtons #493 — implementation checkpoint

- Issue #493 was verified in Project #5 as Backlog; its Foundation dependencies #417/#418/#419/#420/#425 are Done. The reusable Component Lab prerequisite was separately accepted through #557. #493 was advanced through Ready to In progress after confirming the remaining #421 coverage work does not block this independently scoped utility.
- Work is isolated on v3/issue-493-toolbarbuttons, based on bluent-v3; no Dev/main/2.x branch, package, release or deployment was changed.
- Owned Penpot design: Bluent v3 Design System, page 101 ToolbarButtons #493, three editable boards for anatomy/API, state/theme/responsive, and accessibility/RTL/lifecycle. This is an AI-authored engineering design artifact, not human designer sign-off or pixel-diff certification.
- Save/Undo/Redo preserve the public parameter contract. All three observe CommandExecuted and SavePointChanged; Reset therefore disables stale Undo/Redo. Event renders use the renderer dispatcher, stale manager events are ignored, manager replacement detaches old events, disposal removes subscriptions, and icon-only helpers fall back to Tooltip via ToolbarButton.MenuLabel.
- Focused renderer tests: 4/4. Full Release solution build with warnings-as-errors: 0 warnings / 0 errors. Full solution Release tests: 758/758. Utilities and Demo.Pages Release builds: 0 warnings / 0 errors. Docs, Skill, Markdown links and 66/66 public inventory checks passed.
- Dedicated /components/toolbar-buttons demo added, with a live document editor, separate per-document CommandManagers, host-owned save point, Persian RTL icon-only example and live status updates.
- Local Chrome Debug browser evidence is recorded in docs/v3/quality/evidence/issue-493/README.md and chrome-debug-runtime.json: Add/Undo/Redo/Save, save-point transitions, document switch, old-manager detachment, Toolbar ArrowRight + Space, Dark/RTL toggles and 390px viewport all exercised. This is not Edge or published Server/WASM coverage; native Contrast Themes and spoken AT are untested.
- PR/exact-head hosted CI and final Review transition remain pending. Keep this issue In progress until the reviewable PR and hosted checks/evidence are ready.

## 2026-12-16 Bluent #513 CardContent — implementation checkpoint

- Issue #513 passed the design gate and entered In progress on Project #5; implementation is isolated to v3/issue-513-cardcontent from bluent-v3.
- Owned Penpot: Bluent v3 Design System page 107, four editable boards and two true parent-context Variant Containers. Page and board IDs are in docs/v3/design/CARDCONTENT-DESIGN-AND-API-CONTRACT.md and were linked on the Issue.
- Source review confirms the existing CardContent is correctly a plain div.card-content with a single ChildContent: RenderFragment? direct parameter. Card parent owns size, appearance, surface, root semantics, focus and keyboard behavior; no product API/CSS/JS change is currently justified.
- Added a standalone /components/card-contents InteractiveAuto showcase, shared content for a production InteractiveServer probe, and seven focused HtmlRenderer/reflection tests. Focused tests pass 7/7; Demo.Pages and Demo.SSR Release builds pass with 0 warnings/errors.
- Added the canonical component reference, design/API contract, API/asset inventory, task Skill, M86 migration entry, evidence/review records, and index/router links.
- Browser runtime matrix, full solution Release build/test, docs/Skill/Markdown links, final source/design parity, exact-head hosted PR checks and final merge/cleanup remain open. Do not promote to Review/Done before those are actually complete.

### #513 CardContent - latest acceptance checkpoint (2026-12-16)

- Focused CardContent renderer/reflection suite: 11/11.
- Live browser matrix: Chrome and Edge, WebAssembly and production-published InteractiveServer: 96/96 assertions; all four JSON reports show 0 runtime errors and 0 failed network responses. 16 screenshots retained in the four issue evidence directories.
- Coverage includes static/action/selectable/link/disabled parent modes, browser AX tree, pointer/Space/touch emulation, Light/Dark/Excel v3 theme token scopes, forced-colors/reduced-motion emulation, Persian RTL and 320px reflow.
- Residual evidence boundary: no native Windows Contrast Themes, physical touch device or spoken Narrator/NVDA/VoiceOver acceptance is claimed.
- Full solution final verification, documentation gates and exact-head hosted PR checks remain to be rerun/recorded before Review.

### #513 CardContent - final local gate checkpoint (2026-12-16)

- Full solution Release build: 0 warnings / 0 errors.
- Full solution Release tests: 833/833, 0 failed, 0 skipped.
- Focused CardContent tests: 11/11.
- Demo.Pages and production Demo.SSR Release builds: 0 warnings / 0 errors.
- Docs contract: 0 findings; Skills contract: 0 errors; Markdown links: 506 files; Sass and git diff --check pass.
- Browser acceptance: 96/96 across Chrome/Edge x WebAssembly/production InteractiveServer, with zero runtime errors and failed network responses.
- Only exact-head hosted CI and the separate maintainer-approved final integration into bluent-v3 remain; no Dev/main/v2.x merge, NuGet publish or deployment is authorized.

## 2026-12-22 Issue #421 — Component Demo route/API final delivery checkpoint

- Task branch: `v3/issue-421-component-lab-coverage-completion`; PR #743 targets `bluent-v3`. The branch is being reconciled with the latest `bluent-v3` integration commit before final exact-head CI.
- The source-driven census covers 106 public component candidates: 102 direct-API routes and four explicitly approved consumer-composition specimens (Dialog, Toast, Containers and MdiTab). There are no remaining missing, partial or pending candidates. The shared Component Lab’s 18 representative pilots / 66-family queue remain a separate measure and are not represented as full-family acceptance.
- Dedicated routes, Component Directory, machine-readable coverage ledger, fail-closed auditor/regressions, documentation, approved composition overrides and retained browser/design/review evidence are delivered. See `docs/v3/quality/evidence/issue-421/README.md` and `AI-REVIEW.md`.
- The pre-reconciliation exact head passed 69 hosted checks with seven conditional skips and no failures. Because `bluent-v3` advanced with PR #742, rerun the full relevant checks on the reconciled PR head before merge.
- No changes to `Dev`, `main`, stable/2.x packages, releases or deployments are in scope.

## 2026-12-26 ContextMenu #768 checkpoint

- Issue #768 implementation and local acceptance are complete on `v3/issue-768-contextmenu`, based on `bluent-v3`; PR/hosted CI and the requested beta release remain pending. No Dev/main/2.x branch or package has been changed.
- `Bluent.UI.Components.ContextMenu` adds the two-slot `ChildContent` / `Items` composition and reuses Popover/MenuList/MenuItem. Native `contextmenu` is primary; touch uses a cancellable long-press fallback.
- Browser runtime evidence: Chrome/Edge × WebAssembly/InteractiveServer, 40 assertions per cell, 160/160 total; shared Popover regression 434/434. Physical touch, native Windows contrast and spoken screen-reader acceptance are not claimed. Delegated AI design review is accepted; no independent human design signature or pixel-diff certification is claimed. VHD-Penpot page/boards were visually inspected, but the tab suspended before status labels could be refreshed; the board still displays the earlier 136/136 marker while repository evidence is authoritative at 160/160.
- Inventory is now 141 source candidates / 67 retrieval families (59 main UI). The next quality checkpoint must include the updated docs-contract and compiled public API inventory checks.
- Release intent from the maintainer is the next v3 beta after task integration; no NuGet publication occurs before exact-head quality gates and the tagged release workflow.
