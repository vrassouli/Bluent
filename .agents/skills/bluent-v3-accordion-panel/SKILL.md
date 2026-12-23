# Bluent v3 AccordionPanel — Issue #507 task Skill

> **Merged into `bluent-v3` by PR #672 on 2026-12-15** (final PR head `09d830fed09386af006cf29be405d04c1a2d4549`; merge commit `4fc30dee68be412a0d79e9fa99f9554c497ba079`). Issue #507 is closed and GitHub Project #5 Status is Done. This remains unreleased v3 source integration, not a stable 2.x package or NuGet release. It does not replace the #469 parent Accordion Skill or the released 2.x consumer reference.

## Sources of truth

1. [Issue #507](https://github.com/vrassouli/Bluent/issues/507) and actual Status in GitHub Project #5.
2. [Canonical Accordion family reference](../../../docs/v3/components/accordion.md).
3. [#507 design/API contract](../../../docs/v3/design/ACCORDIONPANEL-DESIGN-AND-API-CONTRACT.md).
4. [#507 API/asset inventory](../../../docs/v3/design/ACCORDIONPANEL-API-ASSET-INVENTORY.md).
5. [#507 compiled API migration review](../../../docs/v3/design/ACCORDIONPANEL-API-MIGRATION-REVIEW.md).
6. [Migration ledger M80](../../../docs/v3/design/MIGRATION-IMPACT-LEDGER.md).
7. [Issue #507 quality evidence](../../../docs/v3/quality/evidence/issue-507/README.md).
8. Owned Penpot file **Bluent v3 Design System**, file `b64f6665-c9ab-80b5-8008-c4ac99d9d000`, page 102 `98b14eb3-7de9-80c9-8009-19c6e072fb57`; boards `98b14eb3-7de9-80c9-8009-19c6e09cb03c` (anatomy/API), `98b14eb3-7de9-80c9-8009-19c6e34cf8f5` (states/themes/responsive), and `98b14eb3-7de9-80c9-8009-19c6e922895d` (keyboard/accessibility/lifecycle). These editable Penpot boards are AI-reviewed for engineering design-to-code parity; Hover/Pressed are visually differentiated, the expanded-disabled specimen is no longer clipped, and implementation is checked against the owned board exports. No human designer signature or exhaustive pixel-diff certification is implied.
9. Source: `src/Bluent.UI/Components/AccordionComponent/AccordionPanel.razor(.cs)`; styles: `src/Bluent.UI/Styles/Components/_accordion.scss`; demo: `src/Bluent.UI.Demo.Pages/Pages/Components/Accordions.razor`.

## Isolation and workflow

- Historical task branch: `v3/issue-507-accordion-panel`, based on `bluent-v3`; PR #672 subsequently merged this work into `bluent-v3` on 2026-12-15.
- PR target is `bluent-v3` only. Never merge/cherry-pick into `Dev`, `main`, stable or 2.x; do not publish NuGet or deploy stable assets.
- The #469 Accordion implementation is the parent baseline and remains a separate issue. Keep changes limited to the child extension and shared AccordionPanel lifecycle/style surfaces required by #507.
- The actual GitHub Project #5 Status for #507 is now `Done`, after acceptance, PR #672 merge and issue closure. This is not a release approval for 2.x.

## Public contract

- The only new direct public `AccordionPanel` parameter in #507 is `Disabled : bool`, default `false`.
- `Disabled` disables the native disclosure button. It never mutates `Expanded` and does not silently collapse an already expanded panel.
- The `HeaderAction : RenderFragment?` remains a separate sibling action and is not implicitly disabled. Consumers own that action's authorization/disabled rules.
- `Expand()`, `Collapse()` and `Toggle()` remain callable by the application even when `Disabled=true`. Disabled is not an authorization boundary.
- Preserve `HeadingLevel`, `Expanded`, `ExpandedChanged`, `DeferredLoading`, all class hooks and the inherited Bluent base surface. Do not change the parent `Accordion` API.

## Interaction and accessibility contract

- Preserve the #469 native heading/button disclosure, `aria-expanded`, `aria-controls`, stable panel shell and reciprocal `aria-labelledby`.
- Disabled is native HTML `disabled`; do not replace it with `aria-disabled` on an otherwise operable button.
- Keep independent action controls outside the disclosure button and in normal Tab order.
- Use native Tab/Shift+Tab/Enter/Space. Do not invent arrow-key navigation, roving tabindex, a focus trap or new JS interop.
- When a collapse hides/removes a panel subtree that owns focus, restore focus to the disclosure button after render. Do not steal focus if it was outside the panel. This applies to internally invoked Collapse and externally controlled Expanded transitions.
- Preserve single/multiple parent behavior, deferred child mounting, RTL logical CSS, Light/Dark themes, visible focus, Forced Colors and Reduced Motion.

## Validation

    dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter FullyQualifiedName~AccordionRenderSemanticsTests
    npm run build:scss --prefix src/Bluent.UI
    dotnet build src/Bluent.UI/Bluent.UI.csproj --configuration Release --no-restore -warnaserror
    dotnet build src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj --configuration Release --no-restore -warnaserror
    dotnet build src/Bluent.UI.Demo/Bluent.UI.Demo.csproj --configuration Debug --no-restore -warnaserror
    dotnet build src/Bluent.UI.Demo.SSR/Bluent.UI.Demo.SSR.csproj --configuration Release --no-restore -warnaserror
    powershell -File scripts/quality/run_v3_accordion_panel_browser.ps1 -Mode WebAssembly -Browser Chrome
    powershell -File scripts/quality/run_v3_accordion_panel_browser.ps1 -Mode Server -Browser Chrome
    python scripts/quality/check_v3_docs_contract.py
    python scripts/quality/check_v3_skill_contract.py

The four original Chrome/Edge × WASM/InteractiveServer JSON/PNG reports remain under `docs/v3/quality/evidence/issue-507/browser/`. A later fresh native Windows 11 High Contrast Black / headed Edge / production InteractiveServer run passed 30/30, verified `GrayText` on the disabled disclosure and a visible solid 2px focus ring, with zero failed requests or JavaScript exceptions. It restored the original Windows state exactly. Current #424 copies are under `docs/v3/quality/evidence/issue-424/runtime/m80-accordion/`. Spoken Narrator/NVDA/VoiceOver acceptance was not run.
## Post-merge and native High Contrast status (2026-12-23)

- PR #672 was merged into `bluent-v3` on 2026-12-15. Final PR head: `09d830fed09386af006cf29be405d04c1a2d4549`; merge commit: `4fc30dee68be412a0d79e9fa99f9554c497ba079`. Issue #507 was closed and the real Project #5 Status is `Done`.
- Exact-head hosted CI on PR #672 passed the Release build/tests/five-package validation, compiled CLR export baseline, Docs, Skills, Package Boundary, source/family/evidence policy, Component Lab and applicable browser matrix checks (Chrome/Edge × WASM/InteractiveServer, Firefox and WebKit). Conditional skips were limited to unrelated AppBusyIndicator, DataPager and HierarchyTreeBrowser cells; no executed check failed.
- Original local browser matrix: Chrome WASM 27/27, Edge WASM 27/27, Chrome production InteractiveServer 29/29, Edge production InteractiveServer 29/29; 112/112 total with zero errors.
- Fresh current-#424 native OS proof: headed Edge + Windows 11 High Contrast Black + production InteractiveServer, **30/30**. The disabled disclosure computed color matched the system `GrayText` (`rgb(166, 166, 166)`); the keyboard focus indicator remained visible, solid and 2px; no failed framework/static/CSS/JS request, no uncaught JS exception, live SignalR WebSocket 101. The prior OS state (`flags=126`, disabled, High Contrast White) was restored and read back exactly; no QA-owned Edge process remained.
- The native report/screenshots and copied four-cell matrix are retained in the current Issue #424 folder `docs/v3/quality/evidence/issue-424/runtime/m80-accordion/`. The original Issue #507 snapshots were not overwritten.
- Remaining explicit non-claims: no spoken Narrator/NVDA/VoiceOver result, no independent human designer sign-off, and no exhaustive pixel-diff certification. The native proof is one Edge/InteractiveServer OS run, not a four-cell native-contrast matrix. The #469 parent Accordion Skill and released 2.x docs remain separate.