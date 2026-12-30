# Issue #542 — delegated AI review

**Component:** RedoToolbarButton
**Review type:** AI-performed engineering, API, design, runtime and accessibility review
**Target branch:** bluent-v3
**Status:** Completed — PR #707 merged into bluent-v3; exact-head hosted CI passed (47 success / 4 skipped / 0 failures).
**Reviewed implementation and local-evidence commit:** c55c49b06867d10eb4dedf02c2907c61780c3470

## Scope reviewed

- Public CLR parameter shape, types, defaults and EditorRequired.
- CommandManager.CanRedo availability, Redo() activation and CommandExecuted / SavePointChanged invalidation.
- Subscription replacement, stale sender handling, renderer dispatch and disposal.
- Fluent 2 composition and ownership boundary with ToolbarButton, Button and parent Toolbar.
- Accessible naming, native disabled state, keyboard/focus ownership, RTL and inherited theme behavior.
- Canonical reference, API/asset inventory, owned Penpot boards, demo, migration, Skill and evidence.

## Source/API findings

The existing #493 implementation already preserves the expected three direct parameters (CommandManager, Text, Tooltip), existing FluentIcons.ArrowRedo, CommandManager delegation, both notification subscriptions, renderer dispatch, manager identity replacement and disposal. No product-runtime source defect or justification to widen the public API was found. This issue therefore adds independent contract, test, demo and evidence coverage without changing the released 2.x implementation or introducing another v3 runtime API.

## Findings discovered during delivery and remediations

1. **Demo route was initially static in the SSR host.** The first browser exercise showed that a static route could render the page but could not respond to event-handler clicks. The demo now explicitly uses the repository's InteractiveAuto render-mode convention. The production-published route was then exercised successfully.
2. **Parent demo did not refresh its document value/status when child Undo/Redo buttons changed the manager.** The demo host now observes CommandExecuted and SavePointChanged for both sample document managers, filters inactive-manager events, dispatches StateHasChanged through InvokeAsync, and unsubscribes on disposal. The published browser run confirms live value and state refresh for both documents.

No blocking source/API, rendering, stale-subscription, disabled-state, or accessible-name finding remains in the exercised scope.

## Verification results

| Check | Result |
|---|---|
| Focused renderer/API tests | 5 passed, 0 failed |
| Utilities and Demo.Pages Release builds | 0 warnings, 0 errors |
| Full Release solution build | 13 projects; 0 warnings, 0 errors |
| Full Release solution tests | 963 passed, 0 failed, 0 skipped |
| Documentation contract | 0 findings |
| Skill contract | 7 Skills; 0 errors |
| Markdown links | 599 files checked |
| Public API inventory | 140 source candidates; 66 retrieval families; check mode passed |
| Diff whitespace check | Passed |
| Edge 159.0.4402.70 production SSR / InteractiveAuto | 29/29 assertions: LTR/RTL keyboard navigation, Home/End, Space, Tab stop, focus ring, Light/Dark tokens, forced-colors and reduced-motion emulation, 320px layout; 0 console/network errors |
| Chrome 159.0.8154.108 production SSR / InteractiveAuto | Add/Undo/Redo/new Do/Reset/document switching, live state and Persian name manually verified |
| 320px mobile layout | Edge document scroll width 320px; Chrome controls inspected at 320px |
| Hosted exact-head CI | 47 successful / 4 skipped / 0 failed; exact merged PR #707 head |

## Evidence and residual limitations

The retained Edge report and screenshots live under docs/v3/quality/evidence/issue-542/runtime/. The design source and its exact page/board IDs are linked from the canonical design/API contract.

The browser runs exercise a Production-published SSR host using InteractiveAuto; Edge covers LTR/RTL keyboard navigation, Home/End, Space, Tab stop and focus-visible behavior, plus browser-emulated forced-colors and reduced-motion. They do not assert a separately forced WebAssembly-only and InteractiveServer-only matrix. Native Windows Contrast Themes, physical touch-device behavior and spoken screen-reader output were not independently exercised. No human designer sign-off, pixel-diff certification or native assistive-technology result is claimed.

Review is recorded as AI-performed. Do not move Project #5 to Review until the bluent-v3 PR exists, retained evidence is committed, and hosted checks for the exact PR head are available and green. Do not move to Done until the PR is accepted and merged into bluent-v3.
