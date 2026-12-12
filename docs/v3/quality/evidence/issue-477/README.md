# Issue #477 — Tree quality evidence

## Identity and scope

- Issue: [#477 — Tree](https://github.com/vrassouli/Bluent/issues/477)
- Parent epic: [#416 — Bluent v3 component families](https://github.com/vrassouli/Bluent/issues/416)
- Task branch: `v3/issue-477-tree` (deleted after merge)
- PR: [#630](https://github.com/vrassouli/Bluent/pull/630), squash-merged into `bluent-v3` on 2026-12-12
- Local validation date: 2026-12-12
- Workflow status: Done; issue #477 is closed and Project #5 Status is Done. Hosted PR checks passed 68/68 on reviewed head `d5a58fe87c2a85c11379a0943a956507fd08fd67`; merge commit: `a168592359f9dce45d21f57dc0093d69fd202ce4`.
- No Dev/main/stable/2.x branch, published package, release or deployment is changed.

## Design source

The owned Penpot file Bluent v3 Design System, Page 86, contains three editable boards:

| Board | Node ID |
|---|---|
| Anatomy / public API / ownership | f7ee29a8-1f36-8010-8008-15f1b0944167 |
| Visual states / themes / responsive | f7ee29a8-1f36-8010-8008-15f1b659f783 |
| Keyboard / accessibility / RTL / lifecycle | f7ee29a8-1f36-8010-8008-15f1bc701137 |

The three boards were visually inspected and updated to **AI REVIEWED · DELEGATED** on 2026-12-12. This is the delegated agent's engineering/design review, not an independent human designer signature or pixel-diff certification.

## Source review and fixes

| Finding | Severity | Resolution |
|---|---|---|
| Root and nodes lacked tree/treeitem/group semantics, hierarchy metadata and a root naming requirement. | High | Added explicit roles, hierarchy metadata and caller-supplied accessible root naming. |
| The prior component had no tree keyboard model or roving focus. | High | Added root-scoped arrow/Home/End, Enter/Space, locale-aware type-ahead, RTL direction and sibling keyboard reorder. |
| Focus, checked state and selected state could be conflated. | High | Retained source API without a selected-item model; checked state uses aria-checked only in checkbox mode. |
| Checkbox could act as a second focus/accessibility control. | High | Treeitem owns the aggregate checked state; nested visual input is hidden from AT and removed from Tab sequence. |
| Internal parameter values were overwritten by stale parent render values during keyboard collapse/check updates. | High | Added private internal state synchronized only when incoming parameter values actually change; public parameter surface unchanged. |
| DnD could accept a drop onto the source or one of its descendants. | High | Added self/descendant validation. |
| Callback/cascade work could finish before recursively awaited work. | Medium | Awaited callback and checkbox propagation paths. |
| Parent/DnD registrations were not reconciled on reparent and event handlers could outlive disposal. | High | Added registration reconciliation and event unsubscription/late-notification guards. |
| Active focus could remain on a removed TreeItem. | High | Restores focus to a surviving parent or first remaining visible item after dynamic removal. |
| Non-checkbox Tree rows reserved a blank checkbox column. | Medium | Compact no-checkbox grid; explicit checkbox variant restores the check column. |
| SharedContext was accidentally treated as a direct component parameter during the rewrite. | High | Restored the original CascadingParameter contract and added reflection-based regression coverage. |
| Compiled CLR contract detected the previously omitted root GetClasses() method and an unintended public DisposeAsync override. | High | Restored GetClasses() => bui-tree and switched JS teardown to explicit IAsyncDisposable implementation; compiled CLR baseline and reflection regression now pass. |
| ArrowRight initially attempted to focus a child while its group was still display:none. | High | Queue the active child and perform focus in OnAfterRenderAsync after the expanded render. Edge/Chrome real-browser tests cover collapse/reopen. |
| Reduced-motion expander transition was not suppressed by the original duration-only rule. | Medium | Apply transition:none and animation:none with important priority to Tree expanders; all four live browser cells confirm computed 0s. |
| Penpot specimen implied selection with a focus rail and had low checked-label contrast in Light. | Medium | Removed the rail and corrected checked Light text contrast. |

## Release validation

| Check | Result |
|---|---|
| Focused TreeRenderSemanticsTests | 7/7 passed in Release. |
| Bluent.UI Release build | 0 warnings / 0 errors. |
| Demo.Pages Release build | 0 warnings / 0 errors. |
| InteractiveServer SSR fixture Release build | 0 warnings / 0 errors. |
| Full solution Release build and complete test suite | 0 warnings / 0 errors; 603/603 tests passed. |
| TypeScript ESM/global bundle | Build passed; generated Tree keyboard exports are included in shipped assets. |
| SCSS / shipped CSS | Build passed; regenerated shipped styles include Tree grid and reduced-motion rules. |
| Browser profiles | Each QA-owned profile cleaned; all four latest runs report 0 remaining Chromium processes. |

## Browser matrix — 2026-12-12

| Browser | Renderer | Assertions | Report |
|---|---|---:|---|
| Edge | WebAssembly | 25/25 | runtime/tree-webassembly-edge.json |
| Chrome | WebAssembly | 25/25 | runtime/tree-webassembly-chrome.json |
| Edge | Production-published InteractiveServer | 24/24 | runtime/tree-server-edge.json |
| Chrome | Production-published InteractiveServer | 24/24 | runtime/tree-server-chrome.json |
| **Total** | | **98/98** | |

WebAssembly cases cover named roots, tree/treeitem/group roles, hierarchy metadata, the single Tab stop, branch/leaf expansion semantics, checkbox mixed-state semantics, no duplicate checkbox Tab stops, Arrow/Home/End/Enter/type-ahead, Persian RTL horizontal keys, 320px overflow, browser-emulated forced colors/reduced motion, Chromium AX roles and runtime/network errors.

InteractiveServer cases cover the same core tree/keyboard semantics, server after-render/hydration marker, dynamic removal of the focused node with focus restoration to its parent, browser-emulated media/AX checks, no attributable application JS/network failures and a real SignalR WebSocket 101 handshake.

Each run stores a JSON report and PNG capture in runtime/. The first exploratory probe exposed the stale-parameter collapse issue; the implementation was fixed and the final four-cell matrix above was rerun against the fixed state behavior.

## Evidence boundaries

- Forced-colors and reduced-motion results are browser media emulation, not native Windows Contrast Themes.
- Chromium Accessibility snapshots validate browser accessibility-tree roles, not spoken Narrator/NVDA/JAWS/VoiceOver output.
- No native OS high-contrast visual check or spoken screen-reader transcript was performed for this issue.
- No pixel-diff certification or independent human designer sign-off is claimed.
- Built-in async child loading, provider-backed hierarchy and accessible virtualization are not part of the current Tree API or task acceptance.
- Exact-head hosted GitHub Actions: 68/68 checks passed on the reviewed head. PR #630 was accepted and squash-merged into `bluent-v3` at `a168592359f9dce45d21f57dc0093d69fd202ce4` on 2026-12-12; issue #477 is closed and Project #5 Status is Done.
