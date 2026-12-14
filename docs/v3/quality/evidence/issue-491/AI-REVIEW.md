# AI-performed review — HierarchyTreeBrowser #491

- **Implementation commit reviewed:** `070029d30ee62623e9a8d7bd4d9f1d625eb3283b`
- **Branch:** `v3/issue-491-hierarchy`
- **Intended base:** `bluent-v3`
- **Review date:** 2026-12-14
- **Reviewer:** OpenAI GPT-6 (delegated AI implementation/review)
- **Disposition:** no unresolved local blocking findings; hosted exact-head CI and external/native accessibility limits remain open.

This is an AI-performed engineering/design/accessibility review, not a human code-owner review, designer signature, WCAG certification, or native assistive-technology sign-off.

## Criteria and evidence

| Area | Result | Evidence |
| --- | --- | --- |
| Scope and branch isolation | Pass | Only `HierarchyTreeBrowser` and its recursive renderer are changed for #491; `HierarchyItemBrowser` remains #539. Branch is based on `bluent-v3`; no `Dev`, `main`, or 2.x edits. |
| Public API and compatibility | Pass | Five direct parameter names, five declared public methods, and `HierarchyTreeItem` exported type are preserved. Reflection regression test pins the browser parameters/methods. |
| Accessible root name | Pass | `AdditionalAttributes` is forwarded to the composed Tree. HtmlRenderer tests cover both `aria-label` and `aria-labelledby`, and verify Tree's structural `role`/`tabindex` ownership. |
| Tree semantics and keyboard ownership | Pass | Hierarchy adds no second keyboard/ARIA implementation. Tree continues to own tree/treeitem/group roles, positional metadata, focus and direction-aware keyboard handling. Chrome assertions cover role, root name, one Tab stop, ArrowUp/Down/Right, RootOnly filtering, branch/leaf callback payloads, native CDP pointer hit-tests, deselection and nested expansion. |
| Selection and consumer slot | Pass | Leaf and branch payloads are exercised; selected/deselected callbacks are checked. `ItemOptions` is documented and tested as presentational-only. |
| Async lifecycle | Pass | Latest-request-wins versioning; collapse/disposal invalidates stale requests; recursive refresh enumerates snapshots; public refresh marshals onto the Blazor dispatcher. Production InteractiveServer runtime calls refresh from a worker thread. |
| Design and Fluent alignment | Pass with boundary | Three editable boards exist in the owned Bluent v3 Penpot file: anatomy/API, RTL/theme/responsive, keyboard/accessibility/lifecycle. Implementation reuses shared Tree tokens/semantics and introduces no competing focus model. The boards are AI-authored drafts; no human designer sign-off or pixel-diff certification is claimed. |
| RTL and responsive | Pass in local Chrome | WASM and production InteractiveServer both exercise RTL inheritance and a 320px viewport. Browser forced-colors and reduced-motion are emulated. Local CDP pointer clicks use elementFromPoint hit-tests before native mousePressed/mouseReleased dispatch. |
| Themes / forced colors / motion | Partial | Local probe verified the emulation switches are active, and Tree owns its existing theme/forced-colors/reduced-motion behavior. Native Windows Contrast Themes were not run. |
| Documentation / demo / migration / Skill | Pass | Canonical v3 docs, WASM showcase, production InteractiveServer fixture, M75 migration entry, inventory, task Skill, evidence and issue handoff are present. Legacy 2.x hierarchy docs are unchanged. |
| Build and tests | Pass | Release solution build: 0 warnings / 0 errors. Full Release tests: 731/731. Focused Hierarchy renderer tests: 5/5. Component Lab acceptance tests: 15/15; public inventory tests: 20/20. Docs, Skills, Markdown links (448 files), inventory and queue checks pass. |
| Real browser | Pass for tested matrix | Chrome WASM: 27/27; production-published InteractiveServer: 24/24, including SignalR WebSocket 101 and worker-thread RefreshAsync. Neither run had browser console errors, page exceptions, or failed application responses. |
| Hosted Hierarchy matrix | Pass | Exact PR head `c60bbad1c460033169ade3e5b858dfebb0fcc8fa`: Chrome/WASM 27/27, Chrome/InteractiveServer 24/24, Edge/WASM 27/27, Edge/InteractiveServer 24/24. All four Windows jobs completed cleanup and per-cell JSON/PNG artifact upload. Real Compatibility Browsers run #567 completed 30/30 jobs successfully. |

## Findings and remediation

| Severity | Finding | Decision / fix |
| --- | --- | --- |
| High | The hierarchy wrapper did not forward `AdditionalAttributes` to Tree, leaving consumers unable to supply the accessible name required by the Tree root contract. | Fixed by forwarding the unmatched attributes to Tree; Tree continues filtering structural overrides. Regression tests cover `aria-label` and `aria-labelledby`. |
| Medium | A slow provider response could commit after a newer expansion/refresh or after collapse/disposal. | Fixed with a monotonically increasing load version, collapse invalidation and disposed-state guards. |
| Medium | Recursive refresh iterated mutable registration lists across awaited calls. | Fixed by iterating stable snapshots and stopping when the renderer is disposed. |
| Medium | `RefreshAsync()` could be called by application background work without explicit dispatcher marshalling. | Fixed by keeping the same public `Task RefreshAsync()` signature and routing work through `InvokeAsync`. Verified by the production InteractiveServer worker-thread fixture. |
| Low | Reordering or refreshing siblings without stable render keys could associate state with the wrong node. | Added `@key` by sibling name and documented the existing path contract's requirement that sibling names be unique. |
| Low | Long consumer-provided metadata in the sample slot widened narrow rows. | Constrained demo metadata with a bounded, ellipsized presentation; no global Tree styling was introduced. |

No new public consumer API, dependency, JavaScript module, CSS bundle, global token or stable package surface was introduced.

## Residual limitations

1. Local browser evidence was captured on Chrome/macOS; the hosted exact-head Windows matrix additionally passed on Chrome and Edge in both WebAssembly and production InteractiveServer modes.
2. Forced-colors and reduced-motion were browser-emulated. Native Windows Contrast Themes were not run.
3. Narrator, NVDA and VoiceOver spoken output were not run. DOM/ARIA inspection is not equivalent to spoken AT acceptance.
4. Penpot boards are AI-authored engineering drafts and were inspected/exported; independent human designer approval and pixel-diff certification are not claimed.
5. The generic Component Lab Pilot run #592 initially failed one Chrome/WebAssembly Split Button focus assertion (job `151686386237`). The exact job was retried on the same SHA as `151689809774` and passed; all four Component Lab cells then passed. The first attempt remains visible in CI history and is not hidden. The new Hierarchy-specific hosted matrix is pending. Project #5 remains **In progress** until all exact-head checks and PR review are verified.

## Review conclusion

The implementation is locally complete for the scoped `HierarchyTreeBrowser` work and the identified blocking source/lifecycle findings are fixed. Proceed to maintainer PR review against `bluent-v3`. Exact-head hosted CI is green; do not mark #491 Done until the PR is accepted and merged into `bluent-v3`.
