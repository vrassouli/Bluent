# Issue #493 — ToolbarButtons evidence

**Task branch:** v3/issue-493-toolbarbuttons
**Target:** bluent-v3
**Initial status at the first evidence checkpoint (2026-12-15):** PR #669 was open against `bluent-v3`; this is a historical checkpoint superseded by the verified merge and issue closure recorded at the end of this file.

## Design provenance

Editable Penpot source: **Bluent v3 Design System**, file b64f6665-c9ab-80b5-8008-c4ac99d9d000, page 101 · ToolbarButtons · #493 (ef59e0f3-774a-8037-8009-195ca448ae38).

- Anatomy/API board: ef59e0f3-774a-8037-8009-195ca46d63d3
- Command state/theme/responsive board: ef59e0f3-774a-8037-8009-195d014e64d7
- Accessibility/RTL/lifecycle board: ef59e0f3-774a-8037-8009-195d07f8010c

The boards are editable AI-authored engineering design artifacts. Their review is recorded as AI-performed; this is not a human designer sign-off or pixel-diff certification.

## Implementation scope

- Preserve the three source-backed helpers and direct parameter contracts.
- Observe both CommandExecuted and SavePointChanged so Reset updates Undo/Redo state.
- Dispatch event-driven renders through the Blazor dispatcher; detach subscriptions on parameter replacement and disposal.
- Forward Text or, for icon-only actions, Tooltip as the contextual MenuLabel fallback.
- Add a dedicated document editor demo showing an explicit host save point, separate document managers and Persian RTL.
- Keep generic Toolbar demo and existing 2.x reference/assets unchanged.

## Local validation checkpoint

| Check | Result |
|---|---|
| Bluent.UI.Utilities Release build, warnings as errors | Passed · 0 warnings, 0 errors |
| ToolbarButtonsRenderSemanticsTests | Passed · 4/4 |
| Bluent.UI.Demo.Pages Release build, warnings as errors | Passed · 0 warnings, 0 errors |

Focused renderer tests cover initial state, Do, save point, Undo, Redo, Reset, icon-only accessible labels and the existing public parameter surface.

## Chrome Debug runtime check

A local Chrome Debug run of /components/toolbar-buttons returned HTTP 200 and exercised the interactive document workflow. The saved machine-readable summary is [chrome-debug-runtime.json](chrome-debug-runtime.json). It includes initial disabled state, Add edit, Undo/Redo, Save and save-point state, Undo after Save, Redo to the saved point, switching between two independent document managers, icon-only Persian accessible names, ArrowRight + Space invoking Redo, Dark theme, global RTL, and a 390 × 844 responsive viewport.

This is one local Chrome Debug session; it is not a production-published Server/WebAssembly matrix or Edge run. Native Windows Contrast Themes and spoken assistive-technology output remain untested. Browser screenshots were inspected but the capture service does not persist the PNG bytes.
## Hosted CI status — historical checkpoints before final merge

- The first hosted run at `575b80efe71fd98cd4e655d3d082eb92a90fac6a` passed the Release build/tests, v3 Docs, v3 Skills, source/family snapshot, compiled baseline and evidence policy. This was an early historical head, not the final merged PR head.
- Four Real Component Lab jobs failed before browser execution because the generated 66-family work queue still pointed ToolbarButtons documentation to the legacy 2.x file. The official queue generator has now regenerated the JSON from the updated canonical census.
- Locally, generate_v3_component_lab_queue.py --check and check_v3_component_lab.py now pass. Docs, Skills, Markdown (467 files), public inventory (66/66) and focused Release tests (4/4) also pass.
- The generated queue and evidence correction were committed and pushed. The exact final PR head and successful hosted rerun are recorded in the post-merge status reconciliation below; Issue #493 was subsequently closed after merge.

## Explicit evidence limits

No native Windows Contrast Themes test, spoken Narrator/NVDA/VoiceOver test, independent human design signature, pixel-diff certification, blanket WCAG certification or deployment has been performed or claimed at this checkpoint.

## Delegated AI review — 2026-12-15

This is an AI-performed review under the delegated v3 workflow, not an independent human sign-off.

| Area | Review and evidence | Result |
|---|---|---|
| Public source/API | Exactly three ToolbarButtons components audited. Names, direct parameter names/types, required annotations, icons, package and namespace remain compatible. No new family CSS/JS/resources/public types. | Pass |
| Command behavior | Save follows HasChanges; Undo/Redo follow CanUndo/CanRedo. All observe CommandExecuted and SavePointChanged, dispatch through InvokeAsync, detach on manager replacement and Dispose, and ignore stale senders. Reset and manager replacement covered by renderer tests. | Pass |
| Design | Three editable boards in the owned Penpot page cover anatomy/API, command-state/theme, RTL/accessibility and lifecycle. Matrix corrected against actual save-point behavior: Undo away from the saved point is dirty; Redo back is clean. | Pass |
| Demo | Interactive editor, Add edit, Save, Undo, Redo, independent second document, live title/status, code sample and Persian icon-only RTL. Generic Toolbar page remains unchanged. | Pass |
| Browser | Local Debug demo at /components/toolbar-buttons: 1280x900 Light/LTR and Dark/RTL; 390x844 mobile. Add→Undo→Redo→Save and undo/redo around save point exercised. Document switch preserved independent histories. ArrowRight + Space invoked Redo via parent Toolbar. | Pass |
| Responsive | At 390px, both toolbars fit: x=33, width=339; all six visible command buttons remained within viewport x=0..390. Geometry only, not a broad device matrix. | Pass |
| Docs and quality | Canonical v3 ref, Skill, design/API contract, API inventory, M78, changelog, README, llms.txt and evidence updated. Docs 0 findings, Skills 0 errors, 467 Markdown files link-checked, inventory 66/66. | Pass |
| Release validation | Focused Release tests 4/4; full Release solution build 0 warnings/0 errors; complete Release suite 758/758; git diff --check clean. | Pass |

### Findings fixed

1. **High — Reset left stale Undo/Redo state.** Legacy buttons listened only to CommandExecuted, while Reset publishes SavePointChanged. All helpers now observe the relevant save-point event; renderer test verifies Reset disables all commands.
2. **Medium — icon-only buttons lacked a contextual accessible-name fallback.** Text now falls back to the localized Tooltip through existing ToolbarButton.MenuLabel; renderer test verifies all three names.
3. **Medium — changing CommandManager could leave stale subscriptions.** Components detach old events before attaching to the replacement; a Blazor renderer-host test verifies old-manager events no longer update the current toolbar.
4. **Medium — demo title was stale after Undo/Redo.** The demo host now subscribes to the active manager and cleans up on switch/disposal; browser rerun verified the title.
5. **Low — initial Penpot Undo/Redo matrix inverted save-point semantics.** Corrected the matrix to match CommandManager and browser behavior.

### Explicit residual limits

- No native Windows Contrast Themes / High Contrast OS run.
- No spoken Narrator, NVDA or VoiceOver session; Chromium semantic snapshots are not spoken AT evidence.
- No independent human designer signature or pixel-diff certification; design review is AI-performed.
- Browser diagnostics recorded three static-resource 404 responses. The page remained interactive and no JavaScript page-exception entry was reported; resource URLs were not exposed by the diagnostic interface and remain unclassified.
- No production-published InteractiveServer/WebAssembly cross-runtime matrix or performance benchmark.
- PR #669 is open against bluent-v3 at head 575b80efe71fd98cd4e655d3d082eb92a90fac6a. Exact-head hosted CI is pending; no merge, stable NuGet publication or deployment has occurred.

No blocking source/test/demo defect remains in the locally verifiable scope. The limits above are evidence/environment gaps and are not represented as passes.

## Component Lab queue sync — 2026-12-15

The initial PR #669 CI run failed four Real Component Lab jobs before browser execution. All four failed at the same assertion: the generated 66-family queue did not equal the canonical #494 census. The only mismatch was the ToolbarButtons family documentation path, which was still the legacy 2.x route. The source inventory correctly points to the v3 reference. Regenerated the derived queue using the repository's official generate_v3_component_lab_queue.py --write command (no hand-edit). Then generate_v3_component_lab_queue.py --check and check_v3_component_lab.py both passed locally, including the 66/66 queue assertion and Component Lab source/pilot contracts.

This queue refresh is included as a narrow quality-fixture dependency of the ToolbarButtons documentation routing change. The four hosted jobs must be rerun on the new commit; no claim is made that they have passed yet.
## Post-merge status reconciliation (2026-12-23)

PR #669 was merged into `bluent-v3` on **2026-12-15**. Final PR head: `e606415f1b874b22085a6a92a88dd15cea249737`; merge commit: `2a07b369136394b62e3f45c578ed3bc3f1bd2acf`. Issue #493 was closed on 2026-12-15. Earlier lines in this README stating that the PR was open, that Project #5 remained In Progress, or that hosted CI was pending are historical checkpoints before this final exact-head rerun and merge.

On that exact final head, all applicable hosted workflow suites passed: Baseline Quality and Release build/tests/five-package validation; Documentation Contract; Skill Routing Contract; Public Component Census; Local Package Boundary; Real Component Lab Chrome/Edge × Server/WASM; Chrome/Edge runtime matrix including TextField, Switch, NumericField, RadioGroup, SelectField, LabelInfo and Dialog cells; Firefox Portal Lab; and WebKit Portal Lab. The matrix had three conditional skips only (AppBusyIndicator, DataPager and HierarchyTreeBrowser); there were no failed checks. The generated 66-family Component Lab queue was regenerated by the repository's official generator after the initial pre-browser queue mismatch; the exact final queue/Component Lab runs passed.

The local browser proof remains one Chrome Debug InteractiveWebAssembly session. It is not an Edge run or a production-published Server/WebAssembly cross-runtime matrix. The diagnostic record contains three static-resource HTTP 404 responses; the page remained interactive and no JavaScript page exception was reported, but the diagnostic interface did not expose the resource URLs, so those responses remain unclassified rather than being silently marked as harmless. No native Windows Contrast Themes, spoken Narrator/NVDA/VoiceOver, independent human design signature, pixel-diff certification, blanket WCAG claim, or deployment is asserted. The Penpot page 101 boards are editable AI-authored engineering artifacts, not a human designer sign-off.

The integration is only into the unreleased `bluent-v3` branch. It did not modify `Dev`, `main`, stable 2.x package/docs/assets, publish NuGet or deploy.