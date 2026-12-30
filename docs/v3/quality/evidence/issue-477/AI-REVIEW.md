# Tree #477 — delegated AI engineering review

Date: 2026-12-12
Task branch: `v3/issue-477-tree` (deleted after merge)
PR: [#630](https://github.com/vrassouli/Bluent/pull/630), targeting `bluent-v3`, merged 2026-12-12
Review type: delegated AI technical, design, API, accessibility and runtime review. No human reviewer or independent designer signature is represented.

## Criteria reviewed

- Existing Tree / TreeItem public API and binding defaults are preserved.
- Fluent 2 hierarchy, focus and tree keyboard interaction patterns are mapped to the component's existing expansion, activation, checkbox and DnD features without inventing a selection API.
- Root naming, tree/treeitem/group hierarchy, branch/leaf state, positional metadata, checkbox tri-state, focus visibility and keyboard operation are reviewed.
- LTR/RTL, 320px layout, Light/Dark, forced-colors browser emulation and reduced-motion behavior are inspected.
- Parameter synchronization, recursive checkbox callback sequencing, DnD source/target validation, reparent registration, disposal and active-node focus restoration are reviewed.
- DataList, NavList, Checkbox, shared DndContext and HierarchyItemBrowser ownership boundaries are kept distinct.
- Canonical v3 reference, source inventory, Migration, Changelog, task Skill, demo and reproducible runtime evidence are included.

## Review findings and remediation

The first browser run exposed that parameter values for Expanded were reapplied from the unchanged parent fragment after an internal keyboard collapse. The implementation now synchronizes private state only when the incoming parameter changes; keyboard collapse/reopen passed in both renderers and browsers.

The initial source audit also found no tree ARIA/keyboard model, unawaited recursive cascade work, missing descendant-drop validation, and incomplete parent/DnD registration cleanup. These were corrected and the fixes are covered by renderer and real-browser checks.
The compiled CLR baseline identified a missing existing GetClasses() override and an unintended public DisposeAsync surface. The original method was restored and teardown moved to explicit IAsyncDisposable implementation; the public surface is now checked by both the compiled-contract guard and reflection regression. Browser review also caught focus being requested while an expanded branch's child group was still hidden; focus is queued for after-render. The final reduced-motion rule now disables expander transitions/animations, verified from computed styles in both browsers and render modes.

Visual review found and corrected a reserved checkbox column in no-checkbox mode, an inappropriate focus/selected side rail in the Penpot specimen, and Light checked-label contrast in the design board.

## Acceptance evidence

- Focused Release HtmlRenderer/API tests: 7/7.
- Four live browser/runtime cells: Edge/Chrome × WebAssembly/production-published InteractiveServer, 98/98 assertions total.
- Both InteractiveServer cells perform an actual SignalR WebSocket 101 handshake.
- Both InteractiveServer cells dynamically remove the active TreeItem and verify focus returns to the surviving parent with exactly one roving Tab stop.
- Release builds for Bluent.UI, Demo.Pages and the InteractiveServer SSR fixture: 0 warnings / 0 errors.
- Full solution Release build: 0 warnings / 0 errors; complete test suite: 603/603.
- See quality evidence README and the four per-cell JSON/PNG records under runtime/.

## Residual boundaries

No built-in async child provider or Tree virtualization adapter exists; neither is claimed. Native Windows Contrast Themes, spoken Narrator/NVDA/JAWS/VoiceOver, independent human designer sign-off, pixel-diff certification and blanket WCAG certification were not performed. Exact-head hosted GitHub Actions passed 68/68 checks, and the delegated AI acceptance review accepted PR #630 for squash merge into `bluent-v3`. These unperformed native/human checks remain explicit evidence boundaries, not claims of completed testing.

## Delivery closure

- Exact reviewed source/evidence head: `d5a58fe87c2a85c11379a0943a956507fd08fd67`.
- Hosted GitHub checks on that exact head: 68/68 passed; zero failed or pending.
- PR [#630](https://github.com/vrassouli/Bluent/pull/630) was squash-merged into `bluent-v3` on 2026-12-12.
- Merge commit: `a168592359f9dce45d21f57dc0093d69fd202ce4`.
- Issue #477 is closed; Project #5 Status is `Done`.
- The task branch was deleted after merge; no Dev/main/2.x merge, publish or deployment occurred.
