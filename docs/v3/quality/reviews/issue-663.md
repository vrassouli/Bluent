# DockPanel #663 — delegated AI review record

**Review type:** AI-performed implementation, source, design, accessibility and acceptance review. **No human reviewer or designer sign-off is claimed.**

- Issue: https://github.com/vrassouli/Bluent/issues/663
- Reviewed core implementation commit: `8caf95162026d462888fff56a6fa22531380b85e`
- Generated bundle cleanup commit: `04134a346888f8ed94ac2616b8a2e51d033dd7a9`
- Current branch / PR: `v3/issue-663-dockpanel-layout-final` / [#727](https://github.com/vrassouli/Bluent/pull/727)
- Task branch: `v3/issue-663-dockpanel-layout`
- Intended PR base: `bluent-v3`
- Review date: 2026-12-20
- Evidence: [`../evidence/issue-663/README.md`](../evidence/issue-663/README.md)
- Design: [Owned Penpot Page 137 · DockPanel Floating & layout correction · #663](https://design.penpot.app/#/view/b64f6665-c9ab-80b5-8008-c4ac99d9d000?page-id=7a328fe9-730b-808a-8009-1ff9e5f8e0ab), board `7a328fe9-730b-808a-8009-1ff9e6378274` (**DRAFT**).

## Review scope and decisions

The review inspected the actual source diff and its runtime behavior against the completed DockPanel parent contract (#482), consumer inventory ownership (#546/#545), the DockPanel v3 reference, SplitPanel's containing-block/slot implementation, current theme tokens and Microsoft Fluent 2 surface/elevation principles.

1. **Opaque surface — accepted.** The root of an open DockContainer now uses the existing neutral background surface and stroke. The prior header surface remains distinct. This removes center-content bleed-through without inventing a token or changing the DockContainer API.
2. **Floating elevation and containment — accepted.** Floating retains SplitPanel-owned positioning and the current floating z-index. Existing `shadow4` is applied and the overlay is capped to 100% of its containing region's inline/block dimensions. A global portal or shared z-index rework would violate current ownership and was not introduced.
3. **Host sizing — accepted.** The component participates in host flex growth and preserves zero minimum inline/block sizes plus existing docked block sizing. Browser geometry confirms that docked Start/End containers fill their assigned host slots.
4. **Persistent rails — accepted.** Navigation/Inspector DockBars now live in `StartSide`/`EndSide`, independently of content overlays in `Start`/`End`. Runtime checks confirm both floating regions remain bounded and do not overlap their persistent side rail.
5. **Compatibility/API — accepted.** No component `.razor.cs`, service, enum or public API file changed. No public parameter, callback, service method, role, focus manager, portal or keyboard model was added. SplitPanel continues to own region sizing, resize behavior and established slot/DOM order.
6. **RTL/responsive/theme — accepted for the exercised states.** The demo retains logical Start/End composition; browser evidence covers RTL, Light/Dark, 390px/320px layouts, no page-level horizontal overflow, reduced-motion emulation and browser-emulated forced-colors.
7. **Nested and independent composition — accepted.** The Explorer panel now hosts its own nested DockBar, DockContainer and two nested panel registrations. Nested Floating stays inside its local SplitPanel region without covering its rail or changing parent mode. A separate rotated-actions DockName is hosted by an independent SplitPanel, and its Floating/Pinned commands do not leak to nested or workspace state. Switching away from Explorer unmounts nested content; returning remounts its registrations and active region.
8. **SplitPanel resizing — accepted.** The production probe performs actual CDP pointer drags on Start and End separators in both directions and checks the resulting value against the configured min/max (Start 184/340, End 208/380).
9. **Docs/demo/evidence/Skill — accepted.** The canonical v3 DockPanel reference documents side-slot composition and flex sizing. The Demo reproduces the reported cases. A dedicated issue guard, production browser probe/runner, evidence README and task Skill are retained.

## Findings and remediation

| Severity | Finding | Resolution |
|---|---|---|
| High | Open DockContainer had no opaque root surface; center content showed through. | Added `colorNeutralBackground1` and existing stroke token. |
| High | Floating content and persistent DockBar shared one SplitPanel content region, so the overlay covered the rail. | Moved the persistent Navigation/Inspector rails to independent `StartSide`/`EndSide` regions. |
| Medium | DockContainer did not claim remaining flex space in the sized host. | Added `flex: 1 1 auto`; kept existing min-size and sizing ownership. |
| Medium | A retained Floating width could exceed a SplitPanel region after that region was resized/collapsed. | Added `max-inline-size: 100%` and `max-block-size: 100%`; both Start and End containment now pass in production browser runs. |
| Low | Compact demo grid did not account for the two newly used side slots. | Added an explicit six-region narrow layout and regression assertions. |
| Test reliability | The virtualized-list probe returned before its DOM window reached the final records on Edge. | Changed the wait predicate to require the final record window itself; rerun then passed on both browsers. No product virtualization code was changed. |

No unresolved blocking source or runtime finding was observed in the tested scenarios.

## Verification evidence

- Focused DockPanel renderer/service suite: **8/8 passed**.
- Issue #663 source/markup/browser-probe contract guard: **11/11 passed**.
- SCSS build: passed; only legacy existing Sass/Bootstrap deprecation warnings.
- `Bluent.UI` Release build: **0 warnings / 0 errors**.
- Demo.Pages Release build: **0 warnings / 0 errors**.
- Full solution Release build: **0 warnings / 0 errors**.
- Full solution tests: **1,080 passed, 0 failed, 0 skipped**.
- v3 docs contract: 0 findings; v3 Skills contract: 8 reviewed files, 0 errors; Markdown links: 666 files; public API inventory: 66 retrieval families, no findings.
- Production-published InteractiveServer browser matrix: Chrome `159.0.8154.108` **69/69**, Edge `Edg/159.0.4402.72` **69/69**; each has zero runtime errors and zero HTTP failures. Added checks cover pointer-drag min/max resizing, nested Floating containment, independent DockName mode isolation, and nested child registration across parent unmount/remount. Reports and PNG captures are retained under `docs/v3/quality/evidence/issue-663/browser-production/`.
- `node --check` on the issue probe and `git diff --check`: passed.

The full solution and expanded local browser matrix passed on the final local implementation checkpoint. The original PR head passed its exact-head hosted CI; because this follow-up adds demo/probe/evidence coverage, exact-head CI must run again after its new commit.

## Accessibility and evidence limitations

- Named DockBar groups, icon-only names, active labelled regions and native pressed state are covered by the browser assertions. No ARIA widget pattern or new keyboard behavior was introduced.
- No separate spoken Narrator/NVDA/VoiceOver session was performed. Do not claim screen-reader speech acceptance.
- Forced-colors was browser-emulated only; native Windows Contrast Themes were not tested.
- Reduced-motion was browser-emulated only.
- The owned Penpot board is an editable engineering proposal and remains DRAFT. No independent designer approval or automated pixel-diff was obtained. The review confirms design-decision/implementation consistency, not pixel-perfect parity.
- A stale minified CSS artifact retained conflict-marker text after rebase; it was regenerated from the clean canonical component CSS and verified marker-free, with the Dark-title contrast selector preserved. No v2.x, `Dev`, `main`, stable package, release, tag or deployment was changed.

## Workflow disposition

The delegated AI technical review of the local implementation is complete. Keep the actual Project #5 Status at **In progress** until the follow-up commit is pushed to replacement PR #727 targeting `bluent-v3` and the new exact-head CI is green. Move to **Review** only after that gate. Do not mark the issue Done until the PR is accepted and merged into `bluent-v3` and the issue is closed. This task does not authorize integration into `Dev`/`main` or a stable release.
