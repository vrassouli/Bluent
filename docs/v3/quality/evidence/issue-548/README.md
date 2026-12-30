# Issue #548 — MasterContainer evidence

## Scope and branch

- Issue: https://github.com/vrassouli/Bluent/issues/548
- Branch: v3/issue-548-mastercontainer → bluent-v3 only.
- Project #5 Status: **Done**; Issue #548 is **Closed** after PR #718 merged into bluent-v3 on 2026-12-20.
- Penpot: owned Bluent v3 Design System, Page 133; four editable engineering boards are listed in docs/v3/design/MASTERCONTAINER-DESIGN-AND-API-CONTRACT.md.

## Source/API findings

- Release CLR snapshot identifies a concrete public Bluent.UI.Components.MasterContainer : Bluent.Core.BluentComponentBase.
- The direct parameter surface remains exactly seven parameters and is checked by MasterContainerRenderSemanticsTests.
- No canonical direct consumer markup existed at initial source-census review. The task now adds a dedicated demo and updates the inventory to markup evidence. This is repository evidence, not proof about external consumers.
- The two RenderFragment slots are the only content extension points. No service/DI host or duplicate-host lifecycle is defined by this type.
- The responsive Drawer is reused. MasterContainer does not add modal semantics, overlay, focus containment or independent keyboard behavior.

## Implemented changes

- Root forwards inherited AdditionalAttributes, computed Id, class and merged style.
- Removed the unconsumed MediaQuery observer/private breakpoint mirror and unused _openDetails mirror; the existing controlled OpenDetails behavior remains unchanged.
- OnClose returns the host callback Task to the Drawer close pipeline.
- Added /components/master-containers and navigation discovery.
- Added focused API, root-attribute, fragment and async-close tests.
- Canonical docs, design/API contract, asset inventory, migration entry, task Skill and source inventory are linked from this folder and the component page.

## Executed checks

### Local quality gates (final run after the SSR probe and demo layout correction)

- git diff --check: PASS.
- Sass rebuild: npm run build:scss --prefix src/Bluent.UI: PASS.
- scripts/quality/check_v3_docs_contract.py: PASS, 0 findings.
- scripts/quality/check_v3_skill_contract.py: PASS, 8 reviewed Skill files, 0 errors.
- scripts/quality/check_markdown_links.py: PASS, 651 Markdown files checked.
- scripts/quality/audit_v3_public_inventory.py --check: PASS (140 source candidates, 66 retrieval families).
- scripts/quality/test_v3_compiled_contract.py: PASS, 34/34.
- Public inventory unit tests: PASS, 20/20.
- dotnet build Bluent.sln --configuration Release --no-restore -warnaserror: PASS, 0 warnings / 0 errors.
- dotnet test Bluent.sln --configuration Release --no-build --no-restore: PASS, 1061/1061, 0 failed, 0 skipped.
- Focused MasterContainerRenderSemanticsTests: PASS, 3/3.
- Dedicated Bluent.UI, Demo.Pages and Demo.SSR Release builds: PASS, 0 warnings / 0 errors.

### Shared Component Lab queue compatibility

- The first exact-head hosted pilot preflight failed before the four browser cells started. The fail-closed assertion identified stale generated COMPONENT-LAB-FAMILY-QUEUE.json data for Dialog #459: the source census already pointed to the new canonical MasterContainer v3 reference and /components/master-containers example, while the generated family queue still listed only the old Dialog documentation and MainLayout example.
- Regenerated the 66-family queue using the repository's official python3 scripts/quality/generate_v3_component_lab_queue.py --write command; did not edit or bypass the checker.
- generate_v3_component_lab_queue.py --check and check_v3_component_lab.py now PASS locally: 66/66 family mappings, 18/18 source-linked pilots, zero complete-component claims. The shared Component Lab remains a work queue, not an acceptance badge for MasterContainer.
- The four hosted Component Lab browser cells on the previous head failed at the stale preflight and never reached browser execution. The updated generated queue is included in the next exact-head rerun.

### Real-browser verification

Executed on Chrome + the production-published InteractiveServer SSR host at /compatibility/master-containers-server, which renders the exact /components/master-containers consumer showcase inside a live Blazor circuit.

- **1280 × 900, Breakpoint.Md:** detail Drawer uses the in-flow responsive composition; master and detail are both present.
- **800 × 900, Breakpoint.Lg:** selecting a record opens the responsive full-viewport Drawer; after correcting the showcase's transformed ancestor, the Drawer root is at (0,0) with 800 × 900 bounds. Close action is visible and reachable.
- **390 × 844, Breakpoint.Lg, LTR:** the nested Drawer root occupies (0,0,390,844) and the close button is named "Close Northwind Trading" at the viewport's inline end.
- **390 × 844, Breakpoint.Lg, RTL:** the nested Drawer still occupies the full viewport and the close button moves to the inline-start (x=17), named "Close Contoso Supplies".
- Close callback returns "Dismissed" to the host and the controlled OpenDetails value is reset to false.
- **320 × 780:** the master content remains within its host (master root width approximately 242px inside an approximately 258px example section); no horizontal viewport overflow was observed.
- Browser diagnostics contained only the expected Blazor SignalR/WebSocket connection information; no browser console errors were observed.

The public /components/master-containers showcase is statically prerendered by the general SSR route, so interactive behavior was exercised through the dedicated InteractiveServer compatibility probe. **No WebAssembly browser matrix or Edge browser matrix is claimed.** No automated browser forced-colors/reduced-motion emulation was performed. No native Windows Contrast Themes or spoken Narrator/NVDA/VoiceOver testing was performed.

### Exact-head hosted GitHub validation

Reviewed PR **#718** at head 8ba9a804b1070219aae75962610e113de3e3fd3c (base bluent-v3 at b4275527201c6d335804cf0a9a8b42c7f89af754).

- PR checks: **63 pass, 7 skipped, 0 failed, 0 pending**.
- All 12 task-triggered workflows completed successfully: Skill Routing Contract, Documentation Contract, Public Component Census, Baseline Quality Gate, WebKit Portal Lab, Local Package Boundary, Component Lab Pilot, Firefox Portal Lab, Button Runtime Contract, Interaction Source Contract, Real Browser Lab, and Real Compatibility Browsers.
- Component Lab Pilot run 50587153663: **4/4** Chrome/Edge × WebAssembly/InteractiveServer cells succeeded after refreshing the generated 66-family queue.
- Real Browser Lab run 50587153692: **4/4** Chrome/Edge × WebAssembly/InteractiveServer cells succeeded.
- Interaction Source Contract run 50587153651: success.
- Real Compatibility Browsers run 50587153838: success for all applicable jobs. Seven conditional skips refer to other components outside #548 (AppBusyIndicator, UndoToolbarButton, YScale, HierarchyTreeBrowser, XScale, DataPager and Radio); they are not failed/pending checks.
- Release/Baseline Quality run 50587153745, Documentation Contract 50587153656, Public Component Census 50587153690, Skill Routing Contract 50587153725, Local Package Boundary 50587153751, WebKit Portal Lab 50587153843, Firefox Portal Lab 50587153820, Button Runtime Contract 50587153834: all completed successfully.
- An earlier Component Lab run (50586831107) failed before browser execution because its generated queue was stale; that run was superseded by the successful exact-head run above and is not part of the reviewed PR head's final check set.

The AI review and local/hosted acceptance are complete for the tested scope. PR #718 merged into bluent-v3 on 2026-12-20 at 06:22:28 UTC as 76595683c71e7902ee41ceed6fdd395f142218aa (final head 6848d4a077ceac076b5617e6aeb8a121b9de6c4e). Exact-head checks: 63 success / 7 conditional skips / 0 failures / 0 pending. Issue #548 is Closed and Project #5 Status is Done. The v3 work remains unreleased; the existing 2.x package/reference remains authoritative for released consumers.

### Review and evidence boundaries

- The four Penpot boards are editable AI-authored engineering proposals, not independent human designer approval.
- Browser observations are live layout/interaction checks, not a pixel-diff baseline.
- Chromium/browser interaction evidence does not establish spoken assistive-technology acceptance or native OS contrast certification.
- API compatibility is checked independently against the compiled CLR type and its seven direct parameters; no consumer usage claims are inferred from absence of old demo markup.

The exact reviewed head, hosted checks and remaining evidence limits are recorded above.

## Merge closeout

- PR #718: merged into bluent-v3 on 2026-12-20.
- Merge commit: 76595683c71e7902ee41ceed6fdd395f142218aa.
- Final PR head: 6848d4a077ceac076b5617e6aeb8a121b9de6c4e.
- GitHub checks: 70 total; 63 success, 7 conditional skips, 0 failures, 0 pending.
- Issue #548: Closed. Project #5: Done.
- Release boundary: unreleased v3 integration only; no Dev/main/2.x or stable NuGet/release changes.