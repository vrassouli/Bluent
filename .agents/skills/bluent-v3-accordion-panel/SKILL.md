# Bluent v3 AccordionPanel — Issue #507 task Skill

> **Task-scoped implementation handoff · unreleased · isolated branch only.** This Skill belongs only to [AccordionPanel #507](https://github.com/vrassouli/Bluent/issues/507). It does not replace the #469 parent Accordion Skill or describe the released 2.x component.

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

- Task branch: `v3/issue-507-accordion-panel`, based on `bluent-v3`.
- PR target is `bluent-v3` only. Never merge/cherry-pick into `Dev`, `main`, stable or 2.x; do not publish NuGet or deploy stable assets.
- The #469 Accordion implementation is the parent baseline and remains a separate issue. Keep changes limited to the child extension and shared AccordionPanel lifecycle/style surfaces required by #507.
- Use the real GitHub Project #5 Status path: Backlog → Ready → In progress → Review → Done. Review requires a PR with evidence. Done requires acceptance and merge into `bluent-v3`.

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

The dedicated browser runner records its JSON/PNG output under `docs/v3/quality/evidence/issue-507/browser/`. Browser-emulated forced-colors is not native OS Contrast Themes. Chromium accessibility-tree inspection is not spoken Narrator/NVDA/VoiceOver acceptance. Record every unperformed native/AT test as a residual limitation.
