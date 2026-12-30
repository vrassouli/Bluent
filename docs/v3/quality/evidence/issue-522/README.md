# ToolbarButton #522 — evidence ledger

> **Completed and integrated:** PR [#686](https://github.com/vrassouli/Bluent/pull/686) merged Issue #522 into `bluent-v3` on 2026-12-16 (final head `88ce99fb6b9a445e0407b6b3a66505f89b25e077`; merge `0d34d5e706f10a6a0121f5d245b5438385d33298`). Issue #522 is closed and Project #5 Status is `Done`. This remains unreleased v3 integration, not a stable 2.x/NuGet release.

## Design provenance and review

Owned Penpot **Bluent v3 Design System**, file `b64f6665-c9ab-80b5-8008-c4ac99d9d000`, Page 112: `9496bca2-43d8-8054-8008-1b00c81f6618`.

- Anatomy/API/ownership: `9496bca2-43d8-8054-8008-1b00f0a67ba6`.
- Appearance × Size × State: `9496bca2-43d8-8054-8008-1b0113eaf2e3`.
- Accessibility/keyboard/RTL/responsive/themes: `9496bca2-43d8-8054-8008-1b0118619371`.

All three editable boards were exported and visually inspected. The review is delegated AI design review/acceptance, not a human designer signature or pixel-diff certification.

## Implementation summary

- Source: `src/Bluent.UI/Components/ToolbarComponent/ToolbarButton.cs`.
- Additive API: `Size : ButtonSize`, default Medium; forwarded to primary Button only. All previous parameters and ToolbarButtonAppearance values remain unchanged.
- Existing `_toolbar-button.scss` now styles Small/Large primary actions using the shared Button size metrics; Medium stays the base style. No new stylesheet, CSS family, token, JS, package or icon asset.
- Overflow MenuItem retains #517 visual-only Checked semantics and menu-owned row sizing; no size/ARIA/keyboard API added to MenuItem.
- Parent Toolbar remains owner of roving focus, arrows/Home/End and RTL; Overflow/Popover/MenuList retain responsive measurement, popup/focus and menu traversal ownership.
- Demo: `/components/toolbars`, source `src/Bluent.UI.Demo.Pages/Pages/Components/Toolbars.razor` (all 3 appearances × 3 sizes).
- Focused tests: `tests/RegexSampleGeneratorTest/ToolbarRenderSemanticsTests.cs`.
- Docs: `docs/v3/components/toolbar-button.md`, `docs/v3/design/TOOLBAR-BUTTON-DESIGN-AND-API-CONTRACT.md`, `docs/v3/design/TOOLBAR-BUTTON-API-ASSET-INVENTORY.md`; migration M92; task Skill `.agents/skills/bluent-v3-toolbarbutton/SKILL.md`.

## Verification log

| Check | Result |
|---|---|
| Focused Toolbar renderer/API tests | **14/14 passed** (includes Small/Medium/Large, default Medium, appearance, disabled and pressed state). |
| Sass build | Passed; repo-wide legacy Sass deprecation warnings remain from existing `@import`/Bootstrap functions. |
| Demo Pages Release build | Passed with warnings as errors (0 warnings / 0 errors). |
| Bluent.UI Release build | Passed with warnings as errors (0 warnings / 0 errors) before final full-solution verification. |
| Docs contract / Skill contract | Passed. |
| Markdown link check | **523 Markdown files**, no broken links. |
| Public API inventory check | Passed. |
| Full solution Release build/test | Earlier checkpoint: 13 projects, 0 warnings/errors; **846/846 tests passed** before the final additional default-Medium test and final CSS rules. Re-run on final head below. |

### Browser runtime evidence

Issue-specific probe/runner:

- `scripts/quality/probe_v3_toolbar_button.mjs`
- `scripts/quality/run_v3_toolbar_button.ps1`

All runs target `docs/v3/quality/evidence/issue-522/` and use a dedicated browser profile prefix `bluent-v3-522-toolbar-`; the original #473 browser reports are not overwritten.

| Browser | Render mode | Result | Notes |
|---|---|---:|---|
| Chrome | WebAssembly | **27/27** | No runtime/network errors. |
| Edge | WebAssembly | **27/27** | No runtime/network errors. |
| Chrome | Production InteractiveServer | **29/29** | SignalR WebSocket 101; actual Save click invokes callback and updates live status. |
| Edge | Production InteractiveServer | **29/29** | SignalR WebSocket 101; actual Save click invokes callback and updates live status. |

**Total: 112/112 browser assertions.** Each of the four sessions verifies actual ToolbarButton control heights and appearance variants: Small 24px, Medium 32px, Large 40px; all three Default/Primary/Subtle appearances are present at each size. The parent Toolbar roving focus, horizontal/vertical/RTL behavior, dropdown MenuList focus, narrow Overflow relocation, focus repair, menu traversal and native state toggling also pass. Each runner reported `QA browser cleanup: owned=11, remaining=0`.

Reports: `webassembly-chrome.json`, `webassembly-msedge.json`, `server-chrome.json`, `server-msedge.json`; runner logs/screenshots are retained in `runtime/` where generated.

## Compiled CLR API contract migration

The initial hosted Public Component Census correctly rejected the newly exported `ToolbarButton.Size` property because the frozen contract was not yet updated. A separate Release-metadata candidate was generated and structurally compared before adopting the change. The only difference was `ToolbarButton.Size : ButtonSize` (`get/set`, `[Parameter]`); no other component or shared base changed. The reviewed canonical snapshot now records **140 component types / 861 declared component properties / 204 methods / 8 shared public bases / 23 shared-base properties / 139 constructors / 13 CLR events**.

The repository's `V3CompiledInventory` generator performed the snapshot update. `test_v3_compiled_contract.py` now includes an exact ToolbarButton property-set/signature regression and all cumulative assertions were advanced to 861; the Issue #418 aggregate-ledger test was updated to the same cumulative snapshot. Verification: `--check-contracts` passes; compiled CLR regression suite **31/31**; Issue #418 additive-ledger regression suite **8/8**. The candidate temporary JSON was removed after comparison. Full comparison and compatibility decision are recorded in `docs/v3/inventory/README.md` under the #522 review entry.

## Exact-head verification after syncing the moving integration base

- Task head: `fa6d76a43e7d6a371d07ad5d864328c2150b51b2` (includes latest `origin/bluent-v3` at `6ed8b2cb`; preserves CardFooter migration M90 and records ToolbarButton as M92).
- The full Release build/test and docs gates above were rerun after this base synchronization: **13 projects / 0 warnings / 0 errors; 853/853 tests; Docs/Skill contracts pass; 528 Markdown files; public API inventory pass**.
- The full browser matrix was rerun after synchronization on this task head. Latest reports: Chrome/Edge WebAssembly **27/27 each**; Chrome/Edge production InteractiveServer **29/29 each**. Total **112/112**, with no runtime/network errors, all size heights 24/32/40px, SignalR 101 and a live Save callback in both Server runs. Final runner logs are in `runtime/wasm-chrome-final.log`, `wasm-edge-final.log`, `server-chrome-final.log`, and `server-edge-final.log`.
## Final local verification — current implementation snapshot

The final local source snapshot (including the ToolbarButton-specific Small/Large CSS modifiers and the independent default-Medium test) was revalidated after the earlier 846-test checkpoint:

| Check | Current result |
|---|---|
| Focused `ToolbarRenderSemanticsTests` | **14/14 passed**. |
| Full `Bluent.sln` Release build | **13 projects, 0 warnings, 0 errors**. |
| Full `Bluent.sln` Release tests | **853/853 passed, 0 failed, 0 skipped**. |
| v3 docs contract | Passed, 0 findings. |
| v3 Skills contract | Passed, 7 files reviewed, 0 errors. |
| Markdown links | 528 files checked, no broken links. |
| Public API inventory | Passed (`66/66` family summary). |
| `git diff --check` | Passed; only Git's expected LF→CRLF working-copy notices were emitted. |

The four retained browser reports remain **112/112** successful: Chrome/Edge WebAssembly 27/27 each; Chrome/Edge production InteractiveServer 29/29 each, all with zero runtime errors. In each mode the actual control height is 24/32/40px for Small/Medium/Large. Both InteractiveServer runs established SignalR WebSocket 101 and invoked the Save callback to update the live status.

## Review boundaries and remaining release gates

- This is delegated AI technical/design review; no human reviewer/designer signature is claimed.
- Browser/AX inspection is not spoken Narrator/NVDA/VoiceOver acceptance, native Windows Contrast Themes testing, physical touch-device testing, pixel-diff certification or WCAG certification.
- Exact-head hosted PR #686 CI completed on `88ce99fb6b9a445e0407b6b3a66505f89b25e077`: **62 successes, 4 conditional skips and 0 failures**. PR #686 is merged, Issue #522 is closed and Project #5 Status is `Done`.
- Existing 2.x assets/docs/packages and stable Dev/main/deployments remain untouched.

## Post-merge reconciliation (2026-12-23)

- PR #686 final head `88ce99fb6b9a445e0407b6b3a66505f89b25e077` merged as `0d34d5e706f10a6a0121f5d245b5438385d33298` on 2026-12-16. Issue #522 is closed and Project #5 Status is `Done`.
- Exact-head hosted CI: **62 successes, 4 conditional skips, 0 failures**. PR #685 is a separate CardFooter documentation sync and is not the implementation PR for #522.
- Current focused tests `ToolbarRenderSemanticsTests`: **14/14**. Historical current-snapshot Release solution build: **13 projects, 0 warnings / 0 errors**; tests **853/853**; compiled API regression **31/31**; Issue #418 additive ledger **8/8**. Current Sass build passes, with existing legacy import/function deprecation notices.
- Four-browser/render-mode matrix: **112/112**, Chrome/Edge × WebAssembly/production InteractiveServer (27 each WASM, 29 each Server). Verified all three appearances and 24/32/40px sizes; SignalR WebSocket 101 and live Save callback in both Server sessions; runner cleanup 11 owned / 0 remaining.
- After-merge ownership: PR #697 / Issue #528 added shared focus-visible/Dark/forced-colors/reduced-motion rules to `_toolbar-button.scss`; PR #687 made demo size examples interactive; PR #703 / #529 added ToolbarDivider demo material; PR #743 / #421 added component Demo route/showcase coverage. These do not change the `ToolbarButton.Size` implementation. `ToolbarButton.cs` and focused tests have no post-merge diff.
- No spoken AT, native Windows Contrast Themes, physical touch, human designer sign-off, pixel-diff or WCAG certification is claimed. The Penpot Page 112 boards remain editable, AI-reviewed engineering proposals.