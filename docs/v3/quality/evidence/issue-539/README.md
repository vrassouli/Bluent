# Issue #539 - HierarchyItemBrowser evidence

## Implementation and review checkpoint

- Task branch: `v3/issue-539-hierarchy-item-browser`, based on `origin/bluent-v3` at `83b359784d7803d9b6f06d595b302c4dd3b51b52`.
- The original checkout and unrelated working changes were kept separate from this task worktree.
- Owned editable engineering design: Bluent v3 Design System, Page 123. The three board IDs and design decisions are recorded in `docs/v3/design/HIERARCHY-ITEM-BROWSER-DESIGN-AND-API-CONTRACT.md`.
- The final component contains no test-only data attributes or diagnostic counters. The browser probe reads public DOM semantics, path selector state and rendered items.

## Focused verification

- `Bluent.UI.Utilities` Release build: passed with warnings as errors (0 warnings / 0 errors).
- `Bluent.UI.Demo.Pages` Release build: passed with warnings as errors (0 warnings / 0 errors).
- `Bluent.UI.Demo.SSR` Release build: passed with warnings as errors (0 warnings / 0 errors).
- `HierarchyItemBrowserRenderSemanticsTests`: 8/8 passed. Coverage includes case-insensitive `MustExist` validation, duplicate/new-name validation, async provider loading, callback-gated edit actions, accessible names, forwarded RTL/data attributes and polite empty-state semantics.

## Real-browser runtime evidence (Edge)

The repeatable Windows Edge runner builds or publishes the actual host, starts a dedicated local server, opens a fresh isolated Edge profile, interacts with the Blazor DOM and saves JSON plus PNG evidence. The final clean runs use the component without diagnostic fields or attributes.

- WebAssembly: 33/33 assertions passed; zero console errors, page exceptions or failed network responses.
- Production-published InteractiveServer: 35/35 assertions passed; zero console errors, page exceptions or failed network responses.
- Both runs verify root data, labelled Tree and item region, path selector name, Tree navigation, a bubbling `click.detail=0` folder-activation event (the same branch expected from native button keyboard activation), folder double-click navigation, file double-click confirmation, list refresh, Up, Back, Forward, single-file selection, primary selection callback, Delete callback and item removal, and 360px no-page-overflow behavior.
- The WebAssembly showcase also verifies the Persian RTL browser instance. Both runs verify the folder activation branch through a bubbling synthetic DOM click with `detail=0`, plus file double-click confirmation. The Server run verifies `RefreshAsync()` when invoked from a worker thread and confirms that the provider is re-read.
- Folder activation is exercised by dispatching a bubbling DOM click with `detail=0`, which takes the same component branch expected from native button keyboard activation. Folder and file double-click are exercised through bubbling DOM `MouseEvent` clicks with click detail 1 and 2. These are event-level browser checks, not claims of physical mouse or real keyboard input testing. A separate CDP Enter attempt focused the button, but Edge headless reported `document.hasFocus() === false` and emitted no trusted keyboard click; actual Enter/Space input remains unverified here.

Reports and screenshots are retained beside this README:

- `runtime/hierarchy-edge-wasm.json` and `runtime/hierarchy-edge-wasm-*.png`
- `runtime/hierarchy-edge-server.json` and `runtime/hierarchy-edge-server-*.png`

## Accessibility and visual-review boundaries

Verified in the browser DOM: labelled navigation tree, named path selector, labelled files region, accessible edit/action names, separate selection/focus behavior, Persian RTL propagation, and empty-state live status through focused renderer tests. Light and dark/reduced-motion states have design boards and runtime screenshots; narrow viewport overflow was exercised at 360px.

Not claimed as tested: actual Enter/Space keyboard input in this headless Edge runner, native Windows forced-colors / Contrast Themes, physical touch hardware, or spoken screen-reader output. No human designer sign-off or pixel-diff certification is claimed; the Penpot boards are AI-authored engineering design artifacts.

## Final source verification

- Full `Bluent.sln` Release build: passed, 0 warnings / 0 errors.
- Full solution tests: 948/948 passed, 0 skipped.
- v3 docs contract, Skill contract and public-inventory audit: all PASS.
- `node --check scripts/quality/probe_v3_hierarchy_itembrowser.mjs` and `git diff --check`: PASS.
- Focused renderer tests: 8/8 passed.

## Remaining delivery steps

- Commit and push the isolated task branch, create a PR targeting `bluent-v3`, and attach this evidence. Only then move the actual Project #5 status to Review.
- Do not merge or publish; Done requires accepted merge into `bluent-v3`.
