# Bluent v3 Diagram / DrawingCanvas - task Skill (#488)

> **Merged into `bluent-v3` by PR #650 on 2026-12-15** (final PR head `3c0d0778b2d95bd522876a767594e9c099ddba0d`; squash merge `8bed05164cdda3863612dcdb787b6a12ad2fa508`). Issue #488 is closed. This remains unreleased v3 source integration, not a stable 2.x package or NuGet release. Use this Skill as the post-merge reference; the existing 2.x Diagram documentation and consumer Skill remain authoritative for released Bluent packages.

## Sources of truth

1. [Canonical v3 Diagram / DrawingCanvas reference](../../../docs/v3/components/diagram.md).
2. [Design and API contract](../../../docs/v3/design/DIAGRAM-DESIGN-AND-API-CONTRACT.md).
3. [Public API and asset inventory](../../../docs/v3/design/DIAGRAM-API-ASSET-INVENTORY.md).
4. [Issue #488](https://github.com/vrassouli/Bluent/issues/488) and [one-issue exception recorded in #552](https://github.com/vrassouli/Bluent/issues/552).
5. Owned Penpot file Bluent v3 Design System, page 97, file b64f6665-c9ab-80b5-8008-c4ac99d9d000; exact page and board IDs are in the design/API contract.
6. Source package: src/Bluent.UI.Diagrams/.
7. Demos: /components/diagrams and /components/drawing-canvases.
8. Focused regression tests: tests/RegexSampleGeneratorTest/DiagramRenderSemanticsTests.cs.

## Version and workflow boundaries

- The original implementation work was isolated to `v3/issue-488-diagram`; PR #650 has since merged to `bluent-v3` only. The 2.x/default branches remain unchanged.
- PR #650 was merged only into `bluent-v3`; do not merge/cherry-pick this v3 work to Dev, main, stable branches or 2.x. Do not publish NuGet packages or deploy.
- The exception applies to #488 only and does not resume the wider post-first-18 Component Lab queue.
- Existing docs/components/diagram.md and docs/components/diagram-shapes.md remain the published 2.x consumer references. Do not rewrite them as v3 guidance.

## Composition and API routing

- Package ID: Bluent.UI.Diagrams.
- UI namespace: Bluent.UI.Diagrams.Components.
- Use DrawingCanvas for general drawing and Diagram for nested graph semantics. Diagram accepts only IDiagramTool.
- DrawingCanvas parameters are listed in the canonical reference. Do not invent Toolbar, Nodes, Connectors, Size, Density, Theme, Zoom or persistence parameters.
- The canvas does not render a toolbar. Compose toolbar buttons, tool selectors, undo/redo and inspector controls outside the canvas.
- Circle, Line and Rect parameters are source-backed and unchanged. They now synchronize later parameter changes into their owned model.
- Model ownership, shape interfaces, diagram containers and commands are documented in the API/asset inventory.
- DiagramConnectorBase is abstract. A consumer domain supplies a concrete connector type and its application-specific constraints.

## Interaction rules

- AllowDrag and AllowPan are independent flags using one shared pointer dispatcher. Drag-only must work with AllowPan=false.
- AllowScale and AllowDelete register the respective built-in internal tools. No public DragTool or DeleteElementsTool type exists.
- Tool registration is owned by the canvas. Tool replacement, disablement and disposal must unregister event handlers exactly once.
- Pointer-up commits; pointerleave, pointercancel and tool unregistration cancel/rollback.
- Cancelled drawing previews, ink strokes, connectors and node previews must not become command-history entries.
- Node size is computed from its original pointer-down origin, so drawing to the left/up does not accumulate geometry drift.
- Consumers provide CommandManager when they need undo/redo; the package does not render command buttons.
- Do not describe the SVG surface as a complete keyboard graph editor. The named SVG surface and each rendered element are sequential Tab stops (not roving focus). When Selection is enabled and no consumer tool is active, Enter selects/toggles the focused element, Escape clears selection, arrow keys nudge selected movable elements through DragElementsCommand (Shift = 10×; SnapSize or 1), and Delete removes selected Diagram elements when AllowDelete is enabled. This provides basic keyboard discovery/selection/editing, not directional graph traversal, connector-specific keyboard editing or a complete non-visual graph model.

## Styling, accessibility and RTL

- Canvas host has group semantics; supply a readable aria-label or aria-labelledby through inherited AdditionalAttributes when a consumer-specific name is more useful. The SVG surface name, each shape/node/connector label, geometry/selection suffix and active keyboard instructions resolve through `IStringLocalizer<DiagramResources>` (embedded English fallback plus `fa-IR`).
- Each rendered SVG element is a named `role=group` Tab target with a label that includes its shape/node identity, bounds and selected state; `aria-keyshortcuts` is limited to enabled operations. The visible element focus ring and SVG focus treatment use the system Highlight color in forced-colors.
- Graph x/y coordinates and connector endpoints remain invariant under RTL. Surrounding consumer chrome should use logical CSS.
- Use existing theme/focus roles; do not add a global token or promote draft #418 token names.
- `Bluent.UI.Diagrams` directly depends on `Microsoft.Extensions.Localization`. Consumer apps should use the existing `AddBluentUI()` registration (which calls `AddLocalization()`) and set `CurrentUICulture` through their host localization pipeline. Do not hardcode localized strings in the canvas.
- Live Chrome/CDP on the exact-head Debug host verified native Tab from the Pointer tool to the SVG surface and then a shape group; the full Tab → Enter → ArrowRight → Escape → Enter → Delete → Undo sequence selected, nudged, cleared, deleted and restored a node. A separate fresh draw confirmed the Diagram demo's `OnToolOperationCompleted` callback returns the consumer toolbar to Pointer and enables Undo. This is bounded sequential keyboard editing; directional graph traversal, connector-specific keyboard editing and spoken screen-reader output remain unverified.
- A local Chrome smoke also verified both component routes, named toolbar controls, semantic tool selection, responsive toolbar overflow and RTL mirroring. On the actual Windows 11 host, native High Contrast Black kept the SVG focus outline visible; DrawingCanvas UI Automation/Tab traversal reached its SVG host. Desktop mouse creation/Undo/Redo passed on both routes. Touch emulation is not a physical-device test, and exhaustive pointercancel/pointerleave/pan combinations remain open.

## Verified consumer examples

The compiled task-branch demo pages are the current source for Razor usage. See the exact snippets and build status in the canonical reference. The demo toolbar is consumer-owned.

## Verification

Run from the repository root:

~~~powershell
dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter FullyQualifiedName~DiagramRenderSemanticsTests
dotnet build src/Bluent.UI.Diagrams/Bluent.UI.Diagrams.csproj --configuration Release --no-restore -warnaserror
dotnet build src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj --configuration Release --no-restore -warnaserror
python scripts/quality/check_v3_docs_contract.py
python scripts/quality/check_v3_skill_contract.py
python scripts/quality/check_markdown_links.py
~~~

A focused renderer/source test is not a substitute for a real browser test. Verification on implementation/CI baseline HEAD `03446e84bf47c0896cecbf97c3e792a578a9c688` (2026-12-14): focused Diagram tests 12/12; full test project 738/738; `Bluent.UI.Diagrams` and `Bluent.UI.Demo.Pages` Release builds 0 warnings / 0 errors; docs contract 0 findings; Skills contract 7 reviewed files / 0 errors; Markdown links 448 checked after the review and demo follow-up. Exact-head hosted CI: 55 check runs, 53 success, 2 conditional skips, 0 failures; Real Compatibility Browsers 38 jobs (36 success / 2 skipped); Menu Runtime 4/4. Local Chrome real mouse drag + Undo/Redo passed on both component routes; 320px toolbar overflow and RTL mirroring were inspected; native Windows 11 High Contrast Black focus visibility was verified on the actual VHD-PC4 host. Spoken AT, complete keyboard graph navigation, exhaustive touch/cancel/pan gestures and pixel-diff acceptance remain unverified. The full solution Release build initially failed because `Bluent.UI.Demo.Interactive.Client` referenced `Bluent.UI.Utilities` directly and also transitively through `Bluent.UI.Demo.Pages`; removing the redundant direct ProjectReference resolves the duplicate Static Web Assets key. Client and full solution Release builds now pass with 0 warnings / 0 errors (serial `-m:1`); `Program.cs` Utilities extension usage compiles through the retained transitive dependency. NU1900 was suppressed locally only because the vulnerability metadata feed was unavailable. The four Penpot page-97 boards are ENGINEERING PROPOSALs and have an AI-performed review, not human sign-off or pixel-diff approval.


## Latest delegated review update (2026-12-14)

- A scoped responsive Demo Header was added in `src/Bluent.UI.Demo.Pages/Layout/Header.razor.css`; it preserves existing Header controls and introduces no public API or shared token. Live Chrome checks on `/components/drawing-canvases` at 320/360/375/390/440/768 CSS px in both LTR and RTL found zero visible elements outside the viewport. At 320px the existing Overflow component moves secondary DrawingCanvas commands into the named `More commands` menu after ResizeObserver settles; the Diamond and Ink to shape menu items were opened/selected successfully. This also resolves the prior demo-shell RTL header overflow finding.
- Real-browser gesture coverage was extended on both demo routes using CDP pointer input and Chromium touch emulation: pointercancel/pointerleave and touchCancel roll back previews without history entries; touchEnd commits; Undo/Redo restore state and final cleanup returns the sample canvas to its original clean state. Touch emulation is not a physical-device test.
- The More commands menu was checked with ArrowDown/Enter, Escape and focus return. Diagram Delete was tested with a pointer-selected node and the actual Windows Delete key, then restored with Undo. This is not a complete keyboard-only graph editor.
- Reduced-motion emulation resolves shape animation/transition duration to 0s. Narrator was launched, but no Speech Viewer/audio capture was available, so spoken AT remains unverified.
- All four Penpot page-97 boards still say ENGINEERING PROPOSAL. This remains an AI-performed design/engineering review, not human designer approval or pixel-diff certification.
- Full details and residual limits are recorded in `docs/v3/quality/evidence/issue-488/README.md` and `docs/v3/components/diagram.md`.

## Exact-head delegated review (2026-12-14)

- Current implementation HEAD at the start of the final docs/demo follow-up: `03446e84bf47c0896cecbf97c3e792a578a9c688`. Follow subsequent PR updates for the latest source/docs SHA.
- The current `DrawingCanvases.razor` demo now composes `<CursorLocation />` inside DrawingCanvas child content. This component takes its host from the cascading value; it has no direct `[Parameter]`, listens to PointerMove/PointerOut, and unregisters both events on dispose.
- `ISelectionOptionsComponent` is a public empty marker contract; `DrawRectTool<TOptions>` uses it with `IComponent`. `EventArgsExtensions` provides client/offset point conversions for pointer and wheel args.
- `DrawingCanvas` implements `IDisposable` explicitly (`void IDisposable.Dispose()`); this is framework lifecycle cleanup, not a public callable `Dispose()` consumer method. Avoid listing `Dispose()` under the direct public methods.
- Full acceptance detail and exact residual limitations: [delegated review record](../../../docs/v3/quality/reviews/issue-488.md). Keep keyboard-only graph discovery/selection/traversal/editing and spoken AT as unverified. Penpot page-97 boards remain `ENGINEERING PROPOSAL` and two annotations are stale; no successful Penpot edit, pixel-diff or human design approval is claimed.
- Exact prior hosted check state on `03446e84`: 55 total, 53 success, 2 conditional skips, zero failures; successful macOS WebKit rerun: [job 151779324995](https://github.com/vrassouli/Bluent/actions/runs/49312402651/job/151779324995). A docs/demo follow-up commit changes HEAD and requires fresh exact-head CI before finalizing.

## Compatibility workflow note (2026-12-14)

- The generic real compatibility probe must use CDP `Input.insertText` for native TextField input, then assert both DOM value and the Blazor-bound model. Do not set `HTMLInputElement.value` and dispatch a synthetic `InputEvent` as a substitute: this failed on Edge / Server in the generic harness while the dedicated TextField / Edge / InteractiveServer test passed.
- After correcting the harness and rebasing onto `bluent-v3` `631803aa`, the local Chrome/Edge × Server/WASM compatibility matrix was rerun on source HEAD `13652b0d`: **101/101 per cell, 404/404 overall**, zero errors. JSON/PNG and SHA-256 manifest are retained in `docs/v3/quality/evidence/issue-488/compatibility-rebased/`. Fresh hosted exact-head verification is still required after pushing the rebased branch.


## Latest base synchronization (2026-12-14)

- Task branch rebased onto `bluent-v3` `631803aaa669af50a8a12dba6029aff38fc36cbd`, retaining Chart composition #486 and HierarchyTreeBrowser #491. Diagram is M77 in the migration ledger; HierarchyTreeBrowser owns M75.
- Local post-rebase verification: Diagram tests 12/12; full test suite 755/755; full Solution Release build 0 warnings/errors; docs contract 0 findings; Skills contract 7/7; local links 456 files. Fresh hosted CI on the rebased SHA is still required.
- Compatibility probe fix remains: native CDP `Input.insertText` rather than a synthetic DOM `InputEvent`; the four local browser/renderer cells passed 101/101 before the base rebase.
- Historical pre-merge checkpoint: Project #5 remained Review while acceptance remediation was underway. This was superseded by the final delegated acceptance and merge on 2026-12-15; Issue #488 is now closed. Known non-claims (directional graph traversal/connector editing, spoken AT, physical touch/exhaustive gesture breadth, independent human design sign-off and pixel-diff) remain explicit, not blockers to the bounded accepted contract.


- Post-rebase compatibility proof: all four Chrome/Edge × Server/WASM cells ran after base `631803aa` and passed 101/101 each. See the retained manifest at `docs/v3/quality/evidence/issue-488/compatibility-rebased/README.md`.

## Final exact-head status and design refresh (2026-12-15)

This latest section supersedes earlier pre-refresh statements about stale Penpot annotations and unattributed local 404s.

- Latest reviewed code/docs head before this evidence refresh: 6a592755b59cee6ac07bbd2587574ba0f87a8e86. Exact-head hosted checks all passed: Baseline Quality Gate, docs contract, skill routing, package boundary, component census, Menu Runtime, Chrome/Edge compatibility, Component Lab, Firefox and WebKit. Compatibility: 36 passed / 3 conditional skips / 0 failures; Component Lab 4/4; Firefox 1/1; WebKit 1/1. The skips are unrelated conditional AppBusyIndicator, DataPager and HierarchyTreeBrowser matrix cells.
- Penpot page 97 was updated with new editable text layers for the Interaction footer and Responsive/accessibility implementation observations. Exports of both boards were re-rendered and visually inspected. Two orphaned page-root text scraps were removed. The Addendum evidence footer now points to 6a592755. The four original boards intentionally retain ENGINEERING PROPOSAL; the additive board remains AI REVIEW · NOT DESIGN APPROVAL.
- The previously generic local 404s were reproduced on VHD-PC4: the Release Blazor dev server listens on 127.0.0.1:6235 at /, while the app requests PWA assets under /Bluent/. /Bluent/manifest.webmanifest, /Bluent/service-worker.js and /Bluent/service-worker-assets.js return 404; the matching root paths return 200. This is a local development-host path-base mismatch, not a Diagram component resource. Service-worker registration consequently reports a 404 TypeError in that root-host setup. Do not silently whitelist other application 404s.
- Remaining verification limits: no physical touch digitizer is enumerated on VHD-PC4; Narrator is installed but no speech-viewer/audio-capture path is available; complete directional graph traversal and connector-specific keyboard editing are not implemented. Touch emulation and the documented bounded keyboard model are not substitutes for those claims.
- Project #5 remains Review until the outstanding acceptance evidence/feature gates are resolved. No production/default-branch merge, NuGet publication or deployment is authorized by this task.

## Final delegated acceptance decision (2026-12-15)

**Issue #488 acceptance is complete for the bounded Diagram / DrawingCanvas contract.** This decision supersedes earlier pre-acceptance notes that held Project #5 at Review while treating every evidence limit as a blocker.

- All eight issue acceptance areas have been reviewed against the issue body, canonical API, source, demos, migration record, Penpot page 97, local test evidence and exact-head hosted CI. The implementation preserves the public v2-derived API while correcting independent drag/pan activation, pointer commit/cancel and tool lifecycle, dynamic primitive parameters, geometry/model notification, accessible semantics, localized keyboard instructions and bounded keyboard editing. Both demo routes and their public composition are documented.
- AllowDrag / AllowPan remain independent. Pointer-up commits; leave/cancel/unregister rolls back. Internal tool subscriptions and event handlers are cleaned up. Circle/Line/Rect reapply parameter changes. The model preserves undo/redo history and avoids preview-history pollution. No invented public toolbar, graph persistence, drag/delete tool API or full graph editor was introduced.
- The accepted keyboard/accessibility contract is intentionally bounded: named SVG surface and element groups are sequential Tab targets; Enter selects/toggles; Escape clears selection; arrow keys nudge selected movable elements; Delete removes selected elements when enabled. Directional graph traversal, connector-specific keyboard editing and a full non-visual graph model are not supported or promised by this issue.
- Browser/runtime evidence includes real Chrome/Edge Server/WASM compatibility, Component Lab, Firefox and WebKit, keyboard/focus behavior, touch emulation (not physical hardware), reduced-motion, RTL/LTR, responsive layout, native Windows 11 High Contrast Black and localization-resource checks. The host has no physical touch digitizer and the installed Narrator has no available speech viewer/audio-capture path; spoken AT output and physical-device touch remain unverified and are explicitly not claimed.
- The four original Penpot boards remain ENGINEERING PROPOSAL; the additive source-backed board is AI REVIEW · NOT DESIGN APPROVAL. The Interaction and Responsive/accessibility annotations were refreshed as editable layers and the exported boards inspected. This is an AI-performed delegated review, not independent human sign-off or pixel-diff certification.
- Hosted CI on exact PR head e33d0d1099a5b88174e11b5294d20d9cc7325827: Baseline Quality, Documentation Contract, Skill Routing, Package Boundary, Public Component Census, Menu Runtime 4/4, Component Lab 4/4, Firefox 1/1, WebKit 1/1 and Real Compatibility Browsers 36 passed / 3 conditional skips / 0 failures / 0 pending. Local docs contract, Skill contract and Markdown link contract also passed.
- Runtime and responsive interaction coverage passed. A standalone quantitative latency benchmark and screenshot pixel-diff certification were not produced; no benchmark or exact pixel-parity claim is made. The local development-host PWA/static 404s were traced to a /Bluent/ base-path mismatch on the root-mounted dev server, not a Diagram component asset. A separate local performance sample was invalid under that mismatched host and was not used as evidence.
- **Disposition (completed 2026-12-15):** Issue #488 was accepted under the bounded Diagram / DrawingCanvas contract; PR #650 was merged into bluent-v3 and Issue #488 was closed. The known limits above remain documented and are not broadened into claims of unsupported features or test results.
- Version boundary remains unchanged: merge this task only into bluent-v3; do not merge to Dev, main or stable/2.x, publish NuGet packages or deploy.
## Post-merge integration status (2026-12-23)

- PR #650 was squash-merged into `bluent-v3` on 2026-12-15. Final PR head: `3c0d0778b2d95bd522876a767594e9c099ddba0d`; merge commit: `8bed05164cdda3863612dcdb787b6a12ad2fa508`. Issue #488 closed on 2026-12-15.
- The exact final PR head passed Baseline Quality, Documentation Contract, Skill Routing Contract, Local Package Boundary, Public Component Census, Menu Runtime, Component Lab, Firefox, WebKit and Real Compatibility Browser workflows. The compatibility matrix recorded 36 pass / 3 conditional skips / 0 failures / 0 pending; the three skips were conditional unrelated AppBusyIndicator, DataPager and HierarchyTreeBrowser cells.
- `Bluent.UI.Diagrams` is an existing 2.x package ID and namespace, not a package introduced or split by M77. M77 preserves its package identity and the component parameters; the direct `Microsoft.Extensions.Localization` dependency and the behavioral/lifecycle fixes described above are v3 task changes. Released 2.x docs/package stay unchanged.
- This integration is only into unreleased `bluent-v3`; it does not authorize stable-branch merge, NuGet publication or deployment.
