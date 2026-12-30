# Bluent v3 Popover — Issue #457 task Skill

> **Completed · PR #599 squash-merged into `bluent-v3` · Issue #457 closed · Project #5 Status Done.** Popover v3 remains unreleased until the wider v3 release process is approved. The existing 2.x Popover reference remains authoritative for released consumers.

## Sources of truth

1. [Canonical v3 Popover record](../../../docs/v3/components/popover.md) for source-checked API and usage.
2. [Design/API contract](../../../docs/v3/design/POPOVER-DESIGN-AND-API-CONTRACT.md) for Fluent mapping, Penpot page/board IDs and semantic boundaries.
3. [Public API, event, type and asset inventory](../../../docs/v3/design/POPOVER-API-ASSET-INVENTORY.md) for complete source-checked classifications.
4. [Issue #457](https://github.com/vrassouli/Bluent/issues/457) for acceptance and task status.
5. Owned Penpot file **Bluent v3 Design System**, file `b64f6665-c9ab-80b5-8008-c4ac99d9d000`, Page 76 `cbe18687-07f7-8067-8009-0d38c79abe1d`; anatomy/API board `cbe18687-07f7-8067-8009-0d390c808685`, placement/appearance board `cbe18687-07f7-8067-8009-0d390fc42d59`, interaction/accessibility board `cbe18687-07f7-8067-8009-0d39180c4653`, theme/responsive/RTL board `cbe18687-07f7-8067-8009-0d3fd010649f`. All four editable boards were reviewed against the source-backed API and implementation evidence and are marked **AI REVIEWED · DESIGN ACCEPTED**. This is delegated AI/agent review, not an independent human designer signature or pixel-diff certification.
6. Component source: `src/Bluent.UI/Components/PopoverComponent/`; JS: `src/Bluent.UI.Scripts/src/Popover/`; style: `src/Bluent.UI/Styles/Components/_popover.scss`.
7. Showcase: `/components/popovers`, `src/Bluent.UI.Demo.Pages/Pages/Components/Popovers.razor`; stack probe: `/components/popover-stack-probe`.
8. Renderer tests: `PopoverSurfaceAccessibilityContractTests.cs` and `PopoverInitializationContractTests.cs` under `tests/RegexSampleGeneratorTest/`.
9. Existing JS/browser regressions: `check_v3_popover_js_bundle.py`, `test_v3_popover_js_bundle.py`, `test_v3_popover_foundation_compatibility.py`, and `probe_v3_popover_runtime.mjs`.

## Contract rules

- Preserve required `Trigger` / `Surface`, `Placement`, `Offset`, `Padding`, `DisplayArrow`, `KeepSurface`, `AccessibleTriggerState`, `SurfaceRole`, `SurfaceAriaLabel`, `SurfaceAriaLabelledBy`, `TriggerEvents`, `HideEvents`, `SameWidth`, and `Appearance`.
- Retain all 12 `Placement` values and all 3 `PopoverAppearance` values. Do not invent `Size`, `MaxWidth`, `Delay`, `IsModal`, focus-trap or content-direction parameters.
- Keep role/name semantics explicit. Generic surface has no default role/name; validate caller-supplied roles and mutually exclusive name sources. Do not serialize DOM-only role/name properties as Floating UI settings.
- `AccessibleTriggerState` stays opt-in and author-preserving. Never overwrite consumer-owned `aria-expanded` or `aria-controls`.
- Generic Popover does not move focus on open, trap Tab or implement generic menu/listbox arrow-key navigation. Escape closes the latest active surface and restores focus to its connected enabled trigger. Outside click closes without stealing focus. Existing menu-specific path stays specific to menu-semantic triggers.
- Each registration owns listeners, observers, timers and `autoUpdate` cleanup. Destroying one Popover must not dispose a sibling. Reopening cancels a pending animated hide.
- Use existing Bluent theme tokens; add no global tokens. Respect `prefers-reduced-motion`.
- Content max-width/scroll regions are consumer layout. Shared detached surface has `max-height:100vh` and `overflow:auto`.
- Keep v2.x sources/docs/assets/packages and deployments untouched. All PRs target `bluent-v3`.

## Verification commands

```powershell
npm run build --prefix src/Bluent.UI.Scripts
dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter FullyQualifiedName~Popover
dotnet build src/Bluent.UI/Bluent.UI.csproj --configuration Release --no-restore -warnaserror
dotnet build src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj --configuration Release --no-restore -warnaserror
python scripts/quality/check_v3_popover_js_bundle.py
python scripts/quality/test_v3_popover_js_bundle.py
python scripts/quality/test_v3_popover_foundation_compatibility.py
python scripts/quality/check_v3_docs_contract.py
python scripts/quality/check_v3_skill_contract.py
node scripts/quality/inspect_v3_issue457_evidence.mjs
```

Local Dev01 browser evidence: Chrome/Edge WebAssembly showroom 114/114 each, including all 12 placement open/geometry/Escape checks and six live detached-surface Light/Dark/Light theme assertions; Chrome/Edge production-published InteractiveServer compatibility fixture 83/83 each. Total 394/394 and 18 validated PNG captures (five per WASM run, including Dark with the detached Popover open), with cleanup remaining=0. The theme assertion focuses the real Bluent Switch native checkbox inside the detached surface and toggles it with Space, proving computed foreground/background change while the same DOM node and ARIA role stay open, followed by exact Light restoration. See docs/v3/quality/evidence/issue-457/README.md. The /components/popovers route is static SSR in the SSR host and is not claimed as interactive Server. Native Windows High Contrast Black and White were tested with the detached Popover open, then the original OS state was restored. NVDA 2026.3.0.58174 Speech Viewer announced the expanded/collapsed trigger, detached grouping, in-surface Switch name and on/off status; Space toggled the Switch and Escape restored focus. The original NVDA configuration was byte-for-byte restored. This is task-scoped NVDA acceptance, not a full-library WCAG certification or Narrator/VoiceOver certification. See the Issue #457 acceptance README under docs/v3/quality/evidence/issue-457/acceptance-2026-12-06. Browser-emulated forced-colors is not native OS contrast; Chromium AX is not spoken assistive technology.

Project #5 reaches Review only when a `bluent-v3` PR and reviewable evidence are ready, and Done only after acceptance/merge into `bluent-v3`. Never merge into `Dev` / `main`, publish a stable NuGet package or deploy from this task.

## Completion record

- PR [#599](https://github.com/vrassouli/Bluent/pull/599) was technically reviewed (COMMENT review) and squash-merged into `bluent-v3` at `784738166eae915f7dc1a34c0e3f76a914355694` on 2026-12-06.
- Issue [#457](https://github.com/vrassouli/Bluent/issues/457) is closed as completed; GitHub Project #5 Status is **Done**.
- Exact-head CI: **56/56 successful**; full Release tests **467/467**; browser assertions **394/394**.
- No merge to `Dev` / `main` / stable, no NuGet publication, release or deployment.

## Issue #424 migration ledger closeout: M122-M124

This existing Popover task closes three Issue #424 migration-ledger concerns under Issue #457 / PR #599. PR #599 merged into bluent-v3 on 2026-12-06 (final head fe618a0116189b5652363e7822183de8bbb61678; merge commit 784738166eae915f7dc1a34c0e3f76a914355694). Issue #457 is Closed and Project #5 is Done. Hosted PR checks: 56/56 success; full Release tests recorded here: 467/467.

- M122: generic click-trigger disclosure manages aria-expanded / aria-controls only when those attributes are absent. Consumer-authored attributes are preserved. Hover/focus Tooltip triggers stay outside generic disclosure state; tooltip descriptions are separately managed. AccessibleTriggerState remains opt-in for non-click triggers.
- M123: child teardown is scoped by triggerId. destroyPopover(triggerId) removes only that child's open-stack entry, listeners, owned ARIA, timers/focus intent, detached surface, observers and autoUpdate. Shared Escape listeners remain while a sibling surface is open; whole-manager dispose() is a different lifecycle.
- M124: native High Contrast Black and White were tested on Windows with the Popover open; OS settings restored and read back. NVDA 2026.3.0.58174 Speech Viewer verified trigger disclosure, detached grouping, Switch name/state, Space toggle, Escape dismissal and focus return; original nvda.ini restored byte-for-byte. Do not claim Narrator/VoiceOver, an independent human designer sign-off, pixel-diff or blanket library-wide WCAG certification.
- Local browser validation: 394/394 across Chrome/Edge x WASM/production InteractiveServer; 18 validated screenshots; browser cleanup remaining=0. JS bundle tests 34/34; foundation compatibility 8/8; current #424 Popover test filter 11/11.
- Full issue review and retained evidence: docs/v3/quality/reviews/issue-457.md and docs/v3/quality/evidence/issue-457/README.md. Native captures and NVDA Speech Viewer excerpt are in docs/v3/quality/evidence/issue-457/acceptance-2026-12-06/.

## Deferred hide interop regression — Issue #778

- PR #780 implementation commit `985643bb8eb8798718b60c69173f51064bd06ada`, final PR head `be2bae3171c62bb42c281a2cdd131cf48003bb9a`; squash-merged into `bluent-v3` on 2026-12-30 as `6d8b8b2653296d25b0441b72013c8edc193ca711`. Issue #778 is Closed and Project #5 Status is Done. This is still unreleased v3 integration, not a stable NuGet release.
- When a DOM event (notably DockPanel Close) removes a Tooltip trigger during Blazor dispatch, schedule the JS-to-.NET `HideSurface` acknowledgement with a microtask. Do not invoke the .NET callback synchronously from that active event stack; WebAssembly can reject re-entry while its heap is locked.
- Guard each queued acknowledgement by manager disposal, per-trigger request identity, and the surface's current open state. Reopening cancels the pending acknowledgement; destroying a registration cancels only its trigger; disposing the manager clears all pending acknowledgements.
- Handle rejected acknowledgements explicitly; do not leave an unobserved Promise rejection.
- The regression probe must exercise the real DockPanel Explorer in Chrome/Edge × WebAssembly/InteractiveServer, open the actual Close Explorer Tooltip, dispatch the click while the pointer remains over the trigger, assert hide/dismiss/reopen, and assert no heap-lock or JavaScript exception. Scroll only the exact Close Explorer button into view before pointer input; do not scroll multiple matching close buttons in sequence because later buttons can move the first trigger out of the viewport.
- Evidence and delegated AI review: `docs/v3/quality/evidence/issue-778/README.md` and `docs/v3/quality/reviews/issue-778.md`. Four runtime JSON reports and 22 PNG captures are retained. All exact-head hosted checks passed. The separate npm security follow-up #779 subsequently rebuilt the shipped assets with webpack 5.114.5 and repeated the same four-cell 478/478 runtime matrix; see docs/v3/quality/evidence/issue-779/README.md.
