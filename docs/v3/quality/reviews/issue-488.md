# Issue #488 — delegated AI acceptance review

- Implementation/hosted-CI baseline commit: `03446e84bf47c0896cecbf97c3e792a578a9c688`; this review also covers the follow-up demo/docs commit recorded by the PR head (`fix(v3): contain demo header at narrow widths (#488)`).
- Branch / PR: `v3/issue-488-diagram` → `bluent-v3`; [PR #650](https://github.com/vrassouli/Bluent/pull/650).
- Project #5 Status: **Review**. PR is open, non-draft and mergeable (`mergeStateStatus=CLEAN`); no formal GitHub review approval or merge is recorded.
- Reviewer: delegated AI technical, design and accessibility review. This is not a human code review, designer sign-off, spoken assistive-technology certification or WCAG conformance claim.
- Design source: owned Penpot file **Bluent v3 Design System**, page 97 (`1af586cb-2d33-8029-8009-1788371578b7`): Anatomy/API (`1af586cb-2d33-8029-8009-178837448051`), Interaction (`1af586cb-2d33-8029-8009-178839c8568a`), Model/connectors (`1af586cb-2d33-8029-8009-17883c6cd89b`), Responsive/accessibility (`1af586cb-2d33-8029-8009-17883ecf7cb2`). All four editable boards were exported and visually reviewed against source and runtime.

## Review result

No blocking source/API regression was found in the task diff. The existing public parameter names/types and the SVG/Blazor model are preserved; DrawingCanvas gains deterministic `IDisposable` cleanup without adding/renaming a component parameter. The source audit includes all public type declarations under `src/Bluent.UI.Diagrams`; a source scan found no nested public type declarations. `Components.Internals` public CLR declarations are explicitly identified as implementation-only, not consumer composition points. The empty `ISelectionOptionsComponent` helper contract is noted separately.

The review confirmed:

- `AllowDrag` and `AllowPan` independently activate one shared pointer dispatcher; drag-only no longer depends on pan being enabled.
- Tool ownership is centralized; replacement, disablement, cancellation, leave and disposal release subscriptions and provisional state.
- Pointer-up is the commit boundary; pointer cancellation/leave rolls back temporary drag, pan, marquee, ink, connector and node previews.
- Diagram node geometry derives from the immutable start point and only completed creation enters command history.
- Circle/Line/Rect synchronize subsequent parameters into their owned elements; visual model properties notify their hosts.
- Canvas host exposes `role="group"`; consumers supply `aria-label`/`aria-labelledby` through inherited `AdditionalAttributes`. The SVG surface now exposes a name and active keyboard instructions; each rendered element is a sequentially focusable named SVG group with a selected-state label and enabled-operation `aria-keyshortcuts`. Focused-element state is cleared on ElementHost disposal.
- Graph coordinates remain invariant under RTL; surrounding application chrome uses logical layout. The narrow Demo Header fix was checked on both routes at 320/360/375/390/440/768 CSS px in LTR and RTL, after the Overflow ResizeObserver settled.
- The DrawingCanvases demo now includes `<CursorLocation />` within the cascading DrawingCanvas content. A dedicated headless Chrome/CDP probe dispatched a real `mouseMoved` event inside the named canvas and observed SVG text `80.0,90.0`; moving outside cleared it. PointerMove and PointerOut assertions both passed. The Release Demo application build completed with zero warnings/errors.
- Reduced-motion emulation resolves shape animation and transition durations to zero. Undo/Redo and menu keyboard dismissal/focus return were exercised. A follow-up live Chrome/CDP session verified native Tab to a Diagram element and the complete Enter → ArrowRight → Escape → Enter → Delete → Undo editing sequence.

## Verification on the reviewed branch

- Focused Diagram renderer/source tests: **12/12 passed**.
- Full `RegexSampleGeneratorTest` Release suite: **738/738 passed**, zero failures/skips.
- Full solution, Demo.Interactive.Client, `Bluent.UI.Diagrams`, and `Bluent.UI.Demo.Pages` Release builds: **0 warnings / 0 errors** (serial MSBuild where required).
- v3 docs contract: **0 findings**; Skills contract: **7 reviewed files / 0 errors**; Markdown links: **448 files checked** after the demo and review-record follow-up; `git diff --check` clean.
- Hosted checks on the implementation/CI baseline HEAD `03446e84`: **55 total — 53 success, 2 conditional skips, 0 failures**. The follow-up documentation/demo commit is verified locally below and requires its own hosted CI run. The two skips are DataPager and AppBusyIndicator conditional matrix cells, not failures. Chrome, Edge, Firefox, WebKit and the applicable Server/WASM/component matrix cells passed on that baseline.
- WebKit rerun on the same baseline SHA passed: [job 151779324995](https://github.com/vrassouli/Bluent/actions/runs/49312402651/job/151779324995), `WebKit / macOS / InteractiveServer / D2-D5`, completed 2026-12-14 15:51:14 UTC. The first queued attempt had been cancelled before any steps started; it is superseded by this successful rerun.

Local NU1900 was suppressed only because the NuGet vulnerability metadata endpoint was unavailable. No package/dependency version changed.

## Residual acceptance limits — keep Issue #488 in Review

1. **Keyboard graph interaction:** sequential Tab focus, Enter selection, Escape clear, arrow-key nudging via the normal command-history path, and Delete/Undo are now implemented and verified in live Chrome/CDP. The surface does not provide roving focus, directional traversal between graph nodes, connector-specific keyboard editing or a complete non-visual graph model. Spoken announcements are not claimed.
2. **Spoken assistive technology:** Narrator was installed/launched, but no Speech Viewer/audio capture path was available. Spoken output was not verified.
3. **Physical touch / full gesture matrix:** touch checks use Chromium touch emulation, not a physical device. PointerCancel, PointerLeave, TouchCancel and TouchEnd were exercised, but every pan/drag-selected-node/pointer combination is not exhaustive.
4. **Visual acceptance:** no screenshot pixel-diff or external designer sign-off is claimed. The Penpot boards remain visibly labelled `ENGINEERING PROPOSAL`; the delegated review is recorded as AI-performed.
5. **Penpot annotation freshness:** the Interaction board still contains an old note saying `AllowDrag` activation is commented out, and the Responsive/accessibility board still says the built-in host role/name is absent. Those annotations are stale against the reviewed source (`AllowDrag` is fixed; the wrapper has `role="group"`, with consumer naming via `AdditionalAttributes`). The board images exported after an attempted text update still showed the old copy, so no successful design-file update is claimed here. The design decision and current source truth are captured in the API contract and this review record.
6. **Static-resource diagnostics:** prior local DrawingCanvas smoke sessions recorded generic 404 responses without exposing resource URLs. No associated JavaScript page exception was reported; the resources remain unattributed rather than declared fixed.

The source/build/hosted-CI path has no blocking failure on the previously reviewed SHA; the new keyboard follow-up is still local and requires its own final build/test/evidence and exact-head hosted CI run. The remaining items are genuine feature/evidence limits and are not silently waived. Keep Project #5 at **Review**; do not mark the issue Done while spoken AT, physical-device touch/gesture breadth, design evidence and diagnostic items remain open. The PR remains open; no merge to `Dev`, `main` or stable 2.x, NuGet publication or deployment was performed.

## Compatibility harness correction (2026-12-14)

The initial follow-up hosted run on `ebe28c260d622311a9408472bd6b30b4bf7c1691` reported Edge / Server failure only in the generic live-bound-field assertion. Artifact evidence showed that the workflow had set the DOM input value and dispatched a synthetic `InputEvent`; that is not equivalent to native browser typing, and the focused TextField / Edge / InteractiveServer job passed on the same head. The product TextField implementation was not changed.

The generic probe now focuses/selects the field and uses CDP `Input.insertText`, then observes the DOM input and Blazor-bound model independently. Local full real-browser compatibility probes on the VHD-PC4 host after this harness correction passed **101/101** for Chrome / Server, Edge / Server, Chrome / WASM, and Edge / WASM (404 total assertions; zero recorded errors). `node --check`, docs contract, Skills contract, Markdown links (448 files), and `git diff --check` also pass.

The original Edge / Server hosted failure is retained as a harness defect on `ebe28c2`; the updated probe needs a fresh hosted run on the next commit before the hosted gate can be called green. WebKit on `ebe28c2` passed after rerun (job 151841286520); its first attempt was cancelled before starting any steps due macOS runner queue starvation.


## Rebased integration checkpoint (2026-12-14)

The branch was rebased onto `bluent-v3` base `631803aaa669af50a8a12dba6029aff38fc36cbd`, which includes Chart composition #486 and HierarchyTreeBrowser #491. Both are retained. The migration ledger has been reconciled as Chart M73, AudioCapture/AppBusyIndicator M74 (the existing base numbering), HierarchyTreeBrowser M75 and Diagram/DrawingCanvas M76.

Local verification on the rebased tree: focused Diagram tests **12/12**; full test suite **755/755**, zero failures/skips; full Solution Release build **0 warnings / 0 errors**; docs contract **0 findings**; Skills contract **7 reviewed files / 0 errors**; Markdown links **456 files**; Node compatibility-probe syntax and `git diff --check` passed. The full compatibility probe matrix (Chrome/Edge × Server/WASM) was previously run locally after replacing synthetic `InputEvent` dispatch with native CDP `Input.insertText`: **101/101 per cell**, 404 total assertions. Hosted CI must be re-triggered for the final rebased commit; earlier green/failure results remain tied to their specific historical SHAs.

The remaining acceptance limits remain keyboard-only graph navigation/editing, spoken AT, physical-device touch/exhaustive gesture combinations, Penpot annotation freshness and visual sign-off, and attribution of generic static 404s. Project #5 remains Review.


## Post-rebase real-browser matrix (2026-12-14)

After rebasing onto `bluent-v3` `631803aaa669af50a8a12dba6029aff38fc36cbd`, re-ran all four compatibility cells on implementation source HEAD `13652b0da274b4c388fd362f2a509224c9ab6176`: Chrome / Server **101/101**, Edge / Server **101/101**, Chrome / WASM **101/101**, Edge / WASM **101/101**. This confirms the native CDP `Input.insertText` fix across both renderers and browsers on the updated base; the Blazor-bound TextField model was observed in every cell. **404/404 assertions, zero errors.** JSON and PNG artifacts plus SHA-256 manifest are retained under `docs/v3/quality/evidence/issue-488/compatibility-rebased/README.md`. These checks include responsive/theme/RTL, 200%/400% site zoom, AX tree and cleanup, but do not replace physical-device touch, spoken AT or human visual parity review.


## Per-element keyboard follow-up review (2026-12-14; source commit `d018806db8abeff0f0bbeed87d09e98851034a07`)

- Added focusable named SVG groups for each rendered element, `aria-keyshortcuts`, canvas-level keyboard instructions, and a visible element focus ring with forced-colors `Highlight`. The demo's existing `ToolOperationCompleted` callback is now wired to the Diagram instance so completed draw tools return to Pointer. Disposal clears the focused-element reference.
- Live Chrome/CDP on the rebuilt VHD-PC4 Debug demo proved sequential Tab from Pointer → Drawing surface → Rectangle node. Enter selected; ArrowRight moved the node by one unit through `DragElementsCommand`; Escape cleared selection; Enter plus Delete removed the node; Undo restored it. A separate fresh-draw verification confirmed the completion callback resets the active tool and enables Undo. Focused source/renderer regression coverage was extended.
- Scope is intentionally bounded: Tab provides sequential discovery, not roving focus or geometric/directional graph traversal. Connector-specific keyboard editing and spoken assistive-technology output remain unverified. Physical-device touch, exhaustive gesture combinations, stale Penpot annotations/pixel-diff and independent human designer sign-off remain open.
- This note records local behavior only. The source follow-up is committed as `d018806db8abeff0f0bbeed87d09e98851034a07`; exact-head hosted CI is pending after push. The earlier 53-success/3-skip snapshot belongs only to `dce515eb` and is not evidence for this commit.

## Localized keyboard-accessibility follow-up (2026-12-14; local verification complete, hosted CI pending)

- Replaced fixed English accessibility strings with `IStringLocalizer<DiagramResources>` for the SVG surface name, shape/node/connector names, custom-element fallback, geometry, selected state and keyboard instructions. Added 16 neutral English resource keys and 16 corresponding Persian `fa-IR` values, including the geometry format placeholders. The `fa-IR` satellite is emitted into the Diagram Release output.
- Added a compiled-assembly `ResourceManager` test covering all 16 key pairs. It asserts each Persian value is present, differs from English and contains Persian-script Unicode characters. Focused Diagram suite passes 14/14. `Bluent.UI.Extensions.ServiceCollectionExtensions.AddBluentUI()` already registers `AddLocalization()`, so this follows the established framework service pattern; the package has an explicit `Microsoft.Extensions.Localization` dependency.
- When a consumer drawing tool is active, accessible instructions and shortcut metadata no longer advertise Enter/Escape/nudge/Delete selection commands that the event handler intentionally suppresses.
- Local verification is complete: focused Diagram suite 14/14; full test project 757/757; full Release solution and Debug Demo builds 0 warnings / 0 errors; docs contract 0 findings; Skills contract 7 files / 0 errors; 457 Markdown links checked. A rebuilt live English Demo rendered a localized Rectangle node label through the resource localizer, and the ResourceManager test loaded all 16 English/fa-IR pairs from the compiled assembly/satellite. Hosted CI must be checked on the exact next pushed SHA. Persian runtime UI culture switching, spoken screen-reader output and physical touch remain unverified.
