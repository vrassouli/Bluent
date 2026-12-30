# Component Lab platform and per-family acceptance — #421

**Current state (2026-12-22): shared Component Lab platform is merged and its platform-vs-family contract was explicitly accepted by the maintainer; the formal Page 42 design board remains marked REVIEW REQUIRED, and the per-family ledger remains 18 representative pilots / 66 source families / 0 fully accepted families.** The separate #421 component Demo route/API audit was updated on 2026-12-21 and is described near the end of this page. This page remains the human-readable companion to `COMPONENT-LAB-COVERAGE.json`.

## What is integrated

The shared Component Lab implementation from [PR #551](https://github.com/vrassouli/Bluent/pull/551) is merged into `bluent-v3` as `8c9f2bd1c02fded8a2ecf8b9375a59531e4c8ccc`. Its final validated task head was `a6156adbf45f5a9d9679d2929b2026b37ff4efa3`; the recorded exact-head checks all passed, including the four real browser/render-mode cells:

| Browser | WebAssembly | Published InteractiveServer |
| --- | --- | --- |
| Chrome | Pass | Pass |
| Edge | Pass | Pass |

The integrated Lab provides the shared family navigation, 18 representative existing-API pilot specimens, source-linked examples and copyable Razor, and the browser test path. The canonical queue contains 66 source-candidate families; 16 currently have a real browser specimen. The queue is not an API inventory by itself and the 18 pilot specimens are not 18 finished Fluent v3 components.

## What is not accepted by the platform merge

The family ledger remains **18 representative pilots / 66 source families / 0 fully accepted component families**. Every family issue still owns its own full API and state inventory, Fluent mapping, approved editable design, complete interactive demo, keyboard and accessibility evidence, theme/RTL/responsive checks, docs, Skill, migration and reviewer acceptance. The Lab's shared browser matrix does not substitute for those gates.

Two known pilot boundaries stay explicit: [Slider #442](https://github.com/vrassouli/Bluent/issues/442) and [RangeSlider #443](https://github.com/vrassouli/Bluent/issues/443) have InteractiveServer pointer-binding gaps; their shared rendering smoke must not be described as successful Server pointer interaction.

## Design review boundary

The source-owned artifact is in the `Bluent v3 Design System` Penpot file (`b64f6665-c9ab-80b5-8008-c4ac99d9d000`), page 42 (`e775e67c-d9da-804b-8008-cc7c2dd7ecf7`), board `fce13529-02e2-80e4-8008-de96e1fdaca3` (**Lab platform vs component DoD · REVIEW REQUIRED**). The board and coverage ledger continue to record design approval as **pending**. This document does not claim a maintainer design sign-off; code, build and browser evidence are not substitutes for review of the editable design artifact.


AppBusyIndicator #490 has a separate issue-scoped implementation record in `componentIssueEvidence` and the generated 66-family queue now links its real consumer demo and task evidence. The dedicated showcase route is `/components/app-busy-indicators`; production InteractiveServer uses `/compatibility/app-busy-indicators-server` and production WebAssembly uses `/compatibility/app-busy-indicators-wasm`. Its source-level, renderer, inventory and Safari Server/WASM smoke results are recorded in `docs/v3/quality/evidence/issue-490/README.md` and Draft PR #652. A dedicated hosted 2×2 Chrome/Edge × InteractiveServer/WebAssembly acceptance matrix has been added; those four exact-head cells are pending until CI completes. This is **not** a Component Lab representative scenario or a fully accepted family: `scenarioId` remains null, the family DoD flags remain false, all three Penpot boards remain DRAFT, the dedicated Chrome/Edge × InteractiveServer/WebAssembly browser matrix is pending on the next PR head, and native OS/AT evidence is not claimed. Counts remain **18 representative pilots / 66 source families / 0 fully accepted families**; #421 stays In progress.

## Workflow consequence

The Lab platform is sufficiently integrated to support a component's own work without waiting for all 66 families to be completed. It does **not** automatically promote any component issue, including Icon #429, from its current GitHub Project #5 status. A component may begin only after its own prerequisites and its actual Backlog → Ready → In progress gates are satisfied. The existing parity-debt-first direction for the 18 pilots remains in force; this update does not add a 19th pilot or weaken that decision.

## Separate component-issue evidence (not a Lab pilot)

Issue #447 Tag has a dedicated task branch and Draft PR #584 targeting bluent-v3. Its issue-specific evidence is recorded in the additive componentIssueEvidence section of COMPONENT-LAB-COVERAGE.json; it is deliberately not inserted into the families array.

The Tag task independently records 16/16 focused HtmlRenderer tests, 403/403 full solution tests, 14/14 compiled API contract tests and 112/112 Chrome/Edge × WebAssembly/InteractiveServer assertions, with zero browser cleanup leftovers. Its editable Penpot proposal review and exact-head hosted CI remain pending. This does not create a 19th representative Lab pilot, change the 18 representative-pilot count, increase the 16 families with Lab browser specimens, or alter the 0 fully accepted component-family count. The per-family Definition of Done remains mandatory.

PropertyEditor #483 has its own issue-scoped evidence on task branch `v3/issue-483-propertyeditor` and PR #648 to `bluent-v3`: 713/713 full Release tests; 25/25 compiled CLR contract tests; and 34/34 local Chrome/WebAssembly browser assertions, including the live imperative API and collection-command helpers. Three editable Penpot boards are AI-reviewed, not independently signed by a human designer. These results are recorded in `componentIssueEvidence` in the coverage JSON, not in the representative `families` array. This does not add a 19th pilot or change 18/66/0. Exact-head hosted CI is being rerun after the base rebase; native Windows Contrast Themes and spoken screen-reader acceptance remain unclaimed.


## Independent Issue #421 route/API inventory — 2026-12-21 checkpoint

A separate per-component Demo route/API audit is recorded in [COMPONENT-DEMO-COVERAGE.md](COMPONENT-DEMO-COVERAGE.md), generated [route ledger](COMPONENT-DEMO-ROUTE-LEDGER.json), and [exception evidence](COMPONENT-DEMO-ROUTE-OVERRIDES.json). It analyzes the #494 compiled source census: 106 public candidates, 102 direct-API-covered dedicated routes, four documented exception candidates requiring owner disposition, zero partial and zero missing routes, zero duplicate Razor routes, and zero broken links across 66 Component navigation links.

This issue-specific route/API result does **not** change the Component Lab family ledger above: 18 representative pilots / 66 source families / 0 fully accepted families. It does not declare Fluent v3 design approval, full route runtime, published GitHub Pages refresh behavior, or browser matrix acceptance. The route IA, Penpot provenance and unverified evidence boundaries are documented in [COMPONENT-DEMO-INFORMATION-ARCHITECTURE.md](../design/COMPONENT-DEMO-INFORMATION-ARCHITECTURE.md).
