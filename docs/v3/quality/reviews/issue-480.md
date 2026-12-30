# Bluent v3 SplitPanel â€” AI-performed review (#480)

**Review date:** 2026-12-13
**Reviewed implementation commit:** `9a6f36c2`
**Branch:** `v3/issue-480-splitpanel`
**PR target:** `bluent-v3`
**Reviewer:** AI-performed technical, design-parity and accessibility-source review. No human review or designer sign-off is represented here.

## Scope and source of truth

Issue [#480](https://github.com/vrassouli/Bluent/issues/480), parent Epic #416, SplitPanel public API and implementation under `src/Bluent.UI/Components/SplitPanelComponent/`, styles in `_split-panel.scss`, demo `/components/split-panels`, localized resources, migration M68, canonical docs, and task Skill.

Editable design source: Penpot file **Bluent v3 Design System** (`b64f6665-c9ab-80b5-8008-c4ac99d9d000`), page 90 **SplitPanel anatomy, constraints & accessibility Â· #480 Â· AI REVIEWED** (`051a1ecc-751a-80d6-8009-16d4003d00c8`), revision 1207 at review time. Boards inspected:

- Anatomy and public contract: `051a1ecc-751a-80d6-8009-16d4006c138c`.
- Bounds, responsive behavior and LTR/RTL: `051a1ecc-751a-80d6-8009-16d42f4a281b`.
- States, keyboard, semantics and lifecycle: `051a1ecc-751a-80d6-8009-16d42f4f5f7c`.

All three boards were exported and visually inspected. Implementation parity was checked against their region model, eight separators, flexible center, bound semantics, logical direction, focus treatment and keyboard states. This is an AI comparison, not an assertion of human design approval.

## Review criteria and decisions

| Area | Review | Result |
|---|---|---|
| Public API compatibility | Preserves the nine region fragments, eight `ResizeMode` parameters, eight existing nullable `*MaxSize` parameters, `SetSize(SplitArea, int)`, and enum identity; adds the eight nullable `*MinSize` parameters. | Pass |
| Bounds and mutation | Validates negative/inverted bounds; drag, keyboard and programmatic `SetSize` share the clamp path; an omitted max does not freeze at the initial measurement. | Pass |
| Semantics | Center has no separator; Fixed renders no separator; named interactive separators expose orientation and measured `aria-valuenow`/min/max with tab stops. | Pass |
| Pointer | Pointer-id-scoped gestures; shared DomHelper registers document-level `pointerup` and `pointercancel` for the pointer-up callback and unregisters listeners. | Pass |
| Keyboard | Axis-specific arrows, Shift+Arrow 10px step, Home/End clamping, RTL and bottom/footer direction; only navigation keys suppress browser defaults; Tab is not trapped. | Pass |
| Styling | 24px hit target, 2px handle, logical CSS, visible focus, forced-colors styling and reduced-motion transition handling. | Pass |
| Localization | English and `fa-IR` resize labels/value text are present. | Pass |
| Lifecycle | Container and each PanelResizer record pointer-up, pointer-move and keyboard registration independently after each successful registration; cleanup attempts each registered handler independently and tolerates disconnected JS. | Pass |
| Demo/docs/migration/Skill | Full region showcase, canonical reference, design/API contract, API/asset inventory, migration M68, changelog and issue Skill are included. | Pass |
| Public inventory | Compiled public contract baseline updated with eight new minimum-size parameters; existing public pointer handler contract retained. | Pass |

## Findings resolved during review

1. **High â€” Blazor render-tree crash.** `ElementReferenceCapture` had been placed after the child span closed and conditional `++seq` values could shift later frame sequence numbers. Moved capture inside the separator root and assigned stable explicit sequence IDs to every frame. Production `InteractiveServer` now hydrates and updates without the previous `Unexpected frame type during RemoveOldFrame: ElementReferenceCapture` exception.
2. **Medium â€” partial listener registration cleanup.** Pointer and keyboard setup previously shared an overly broad success flag/cleanup path. Registration state is now recorded independently immediately after each successful step; disposal attempts each corresponding unregister independently, with disconnected-circuit handling.
3. **Medium â€” splitter hit target.** The resizer hit area is 24px while the visible handle remains 2px, matching the design intent without making the visible divider visually heavy.
4. **Medium — stale production CSS bundle after base sync.** Rebase/checkout left the tracked minified CSS newer than the Sass source, so incremental BundlerMinifier skipped regeneration and Production initially served stale 8px splitter hit targets without the handle selector. Forced a fresh bundle generation, verified the shipped minified file contains the 24px target and 2px handle rules, and added `test_v3_splitpanel_asset_contract.py` so this artifact contract is checked directly. The final production browser run passes in both browsers.


5. **Test isolation â€” responsive state.** The 320px probe originally inherited a max-sized RTL region from the preceding keyboard assertion. It now restores the region to its minimum before 390px/320px checks, so the responsive assertion measures the intended baseline state.

6. **Acceptance gap — representative large dataset in the demo.** The initial showcase demonstrated nested regions and consumer-owned content states but did not include a real large-data example. Added a 10,000-record `Virtualize` composition inside the Center region, keeping virtualization owned by child content as required by the API contract. A production InteractiveServer wrapper runs the same showcase; Chrome and Edge each verified 20 rendered rows initially and rows 9,981–10,000 after scrolling, with zero runtime and HTTP failures. A source guard protects the demo and browser assertions.

No unresolved blocking product-code finding was observed in the reviewed scope.

## Verification evidence

- Focused `SplitPanelRenderSemanticsTests`: 21/21 passed.
- Full Release solution suite on rebased Wizard + SplitPanel base: 669/669 passed.
- Full Release solution build with warnings as errors: 0 warnings, 0 errors.
- Compiled public-contract suite: 23/23 passed; production CSS asset contract: 2/2 passed.
- Public inventory audit, docs contract, Skill contract and Markdown links: passed.
- TypeScript scripts and SCSS builds: passed; BundlerMinifier was explicitly re-run after the base sync and the resulting shipped `bluent.ui.components.min.css` was checked.
- SSR demo Release build: passed.
- Production-published `InteractiveServer` browser probe: Chrome 23/23, Edge 23/23; zero runtime errors and zero HTTP failures. In addition to the eight-region splitter contract, it verifies a 10,000-row virtualized list stays at 20 DOM rows and advances to IDs 9,981–10,000 when scrolled to the end. See [browser evidence](../evidence/issue-480/README.md).

The implementation baseline was reviewed at commit `9a6f36c2`. The post-rebase production CSS bundle refresh and its automated asset contract are retained in the follow-up task commit. Hosted PR checks are tracked on the final branch head separately.

## Residual limitations

- Native Windows Contrast Themes were not tested; forced-colors was browser-emulated.
- Spoken Narrator/NVDA/VoiceOver output was not captured. ARIA/keyboard DOM behavior was tested, but this is not a native assistive-technology certification.
- Penpot comparison is AI-performed; there is no human designer sign-off represented here.
- The component is integrated into the unreleased `bluent-v3` branch via PR #640 (squash merge `ad5a88fe`). The 10,000-record demo/production verification is a follow-up task PR against `bluent-v3`; no stable/v2 branch or package was changed.
