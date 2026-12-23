# Issue #509 — Chart Dataset evidence

> **Completed and merged:** PR #674 merged into `bluent-v3` on 2026-12-15 (final task head `0b47f5c0e51432b7adb3a1f6099bb18b4f6ab1e6`, merge `2d301902ce10d0020589700a09dfc692c8f0c009`). PR #675 merged the completion Skill follow-up (final head `bc956ca45b7c412b8048dcc9957614f8981c274b`, merge `c315fa9f83ae0bfdc7a01317d1c1336e0fda5592`). Issue #509 is closed and Project #5 Status is `Done`. This is v3 integration only; it is not a stable 2.x or NuGet release.

## Identity and isolation

- Issue: https://github.com/vrassouli/Bluent/issues/509
- Parent Epic: https://github.com/vrassouli/Bluent/issues/416
- Related Chart composition: [#486](https://github.com/vrassouli/Bluent/issues/486)
- Related ordering report: [#411](https://github.com/vrassouli/Bluent/issues/411)
- GitHub Project: Bluent Project #5; actual workflow status: **Done** (verified after both PR merges).
- Historical task branch: `v3/issue-509-chart-dataset`, created from `bluent-v3` and deleted after merge.
- PRs: [#674](https://github.com/vrassouli/Bluent/pull/674) (implementation/demo/tests) and [#675](https://github.com/vrassouli/Bluent/pull/675) (completion Skill metadata); both merged into `bluent-v3`.
- Delegated AI review: [AI-REVIEW-2026-12-15.md](AI-REVIEW-2026-12-15.md), exact reviewed implementation commit df81934664cc7cb18d42fc42f06cf1b4f8174d7b; no blocking findings, residual limits retained.
- Stable `Dev`/main/v2.x source, generated release assets, stable NuGet, tags and deployments: unchanged

## Source/API review

Reviewed `src/Bluent.UI.Charts/Components/Dataset.cs` and `Chart.cs`.

- `Dataset<TKey,TValue>` is a declarative `ComponentBase` child, not a standalone visible or keyboard-interactive component.
- Exact direct consumer parameters: required Data; ChartType (Bar); Label; BorderColor; BackgroundColor; BorderWidth; BorderRadius; BorderSkipped; Smooth; FillTarget.
- The public Chart property is a cascading parent reference, not a consumer-supplied parameter. The generic component does not inherit the shared visual base or Tooltip/Id/Class/Style/AdditionalAttributes surface.
- On each parameter set, Dataset captures current culture, snapshots its Data enumerable once and registers with the parent. Projection serializes keys using the captured culture, preserves the first duplicate serialized key, emits `default(TValue)` for missing keys and unregisters on disposal.
- Chart owns shared category ordering, canvas, Chart.js instance/reconciliation, keyboard/ARIA, theme, RTL text direction, responsive behavior and JavaScript lifecycle. No new Dataset JS/CSS/static asset, API member, event, callback or independent DOM is introduced.
- #411's ordering concern remains parent-owned: the stable topological merge and cycle diagnostic were addressed in #486. Dataset consumes the resolved parent key order and does not implement a second sort.

## Design artifact

Owned editable Penpot file **Bluent v3 Design System**, ID `b64f6665-c9ab-80b5-8008-c4ac99d9d000`.

- Page 104 — `98b14eb3-7de9-80c9-8009-19e1a4fed67a`
- Anatomy/composition board — `98b14eb3-7de9-80c9-8009-19e1caae74d6`
- Public API/lifecycle board — `98b14eb3-7de9-80c9-8009-19e1cd04669e`
- States/direction/acceptance board — `98b14eb3-7de9-80c9-8009-19e1d1f6c178`

The boards are editable engineering design proposals. They are not independent human designer sign-off or pixel-diff certification.

## Implemented artifacts

- `src/Bluent.UI.Demo.Pages/Pages/Components/Charts.razor`: dedicated “Dataset key alignment” live demo with Bar/Line series using different month keys, nullable values, a semantic companion table and an update action.
- `tests/RegexSampleGeneratorTest/ChartDatasetRenderSemanticsTests.cs`: eight focused HtmlRenderer/API tests.
- `scripts/quality/probe_v3_chart_dataset.mjs`: repeatable Edge CDP WebAssembly demo probe.
- `docs/v3/components/chart-dataset.md`: canonical v3 reference.
- `docs/v3/design/CHART-DATASET-DESIGN-AND-API-CONTRACT.md`: Penpot/design/API/runtime contract.
- `docs/v3/design/CHART-DATASET-API-ASSET-INVENTORY.md`: source-derived public API and asset inventory.
- `docs/v3/design/MIGRATION-IMPACT-LEDGER.md`: M81 migration entry.
- `.agents/skills/bluent-v3-chart-dataset/SKILL.md`: task-specific handoff Skill.
- `docs/v3/quality/evidence/issue-509/runtime/`: retained browser JSON report and PNG screenshot.

## Verification log

| Check | Result | Notes |
| --- | --- | --- |
| Focused `ChartDatasetRenderSemanticsTests` | **8/8 passed** | Parent registration validation, registration order, no standalone markup, snapshot/update, duplicate/missing keys, disposal, API inventory and config projection. |
| Parent `ChartCompositionContractTests` | **6/6 passed** | Shared Chart composition contract remains unchanged. |
| Full `Bluent.sln` Release build | **Passed; 0 warnings, 0 errors** | `dotnet build Bluent.sln --configuration Release --no-restore -warnaserror`. |
| Full `Bluent.sln` Release tests | **790/790 passed; 0 failed; 0 skipped** | `dotnet test Bluent.sln --configuration Release --no-build`. |
| Chart package Release build | **Passed; 0 warnings, 0 errors** | Warnings treated as errors. |
| Demo.Pages Release build | **Passed; 0 warnings, 0 errors** | Includes the new key-alignment demo. |
| Chart script build | **Passed** | Generated bundle output was restored; #509 adds no JS source or packaged bundle. |
| Chart script `npm audit` | **0 vulnerabilities** | No dependency change. |
| v3 docs contract | **Passed; 0 findings** | `check_v3_docs_contract.py`. |
| v3 Skill contract | **Passed; 0 findings** | `check_v3_skill_contract.py`. |
| Markdown links | **Passed; 480 files scanned** | `check_markdown_links.py`. |
| Git whitespace check | **Passed** | `git diff --check`. |
| Live browser probe | **7/7 passed** | Microsoft Edge headless CDP, fresh Debug Blazor WebAssembly host at `/components/charts`; see JSON/PNG in `runtime/`. |

### Live Edge WebAssembly assertions

1. Dataset section rendered a non-empty Chart.js canvas.
2. Canvas had the supplied accessible name, image role and Chart-owned focus behavior; no Dataset DOM wrapper was introduced.
3. Companion HTML table exposed Month, Actual and Forecast columns and four rows.
4. Missing nullable category values appeared as chart gaps and em dashes in the table.
5. Update control was a native button and table caption was present.
6. Clicking Update replaced both typed Dataset snapshots and updated table values.
7. At 320px viewport the document/body had no page-level horizontal overflow.

Browser report: `runtime/edge-webassembly-dataset-key-alignment.json`; screenshot: `runtime/edge-webassembly-dataset-key-alignment.png`.

## Review limits and remaining gates

- The original #509 browser evidence is a local Edge **Debug WebAssembly** run (7/7). A separate production-published InteractiveServer matrix is not claimed.
- Native Windows Contrast Themes, spoken Narrator/NVDA/VoiceOver output, physical-device testing and pixel-diff design certification were not performed.
- Penpot boards are engineering proposals, not a human designer approval.
- Historical pre-merge checkpoint above was superseded by the merged PR records and completion addendum below.
- Issue #509 is already closed after accepted merge into `bluent-v3`; Project #5 Status is `Done`.

No merge into `Dev`/main/stable, stable package publication, tag or deployment is authorized by this task.
## Post-merge and current #424 revalidation (2026-12-23)

### Accepted delivery

- PR [#674](https://github.com/vrassouli/Bluent/pull/674) was squash-merged on 2026-12-15. Final PR head: `0b47f5c0e51432b7adb3a1f6099bb18b4f6ab1e6`; merge commit: `2d301902ce10d0020589700a09dfc692c8f0c009`.
- PR [#675](https://github.com/vrassouli/Bluent/pull/675) merged the documentation-only completion Skill follow-up on 2026-12-15. Final PR head: `bc956ca45b7c412b8048dcc9957614f8981c274b`; merge commit: `c315fa9f83ae0bfdc7a01317d1c1336e0fda5592`.
- Exact-head checks: PR #674 **47 success, 3 conditional skips, 0 failed**; PR #675 **38 success, 3 conditional skips, 0 failed**. The skips were unrelated AppBusyIndicator, DataPager and HierarchyTreeBrowser cells. Issue #509 closed at 2026-12-15 and Project #5 Status is `Done`.
- The historical task branch `v3/issue-509-chart-dataset` was deleted after merge. No 2.x/stable branch, NuGet package or release was changed by this task.

### Revalidation on the current Issue #424 source tree

- Current task branch head at revalidation: `25c2221e70e4fcf32cf6e505d22723275b7bbbc5`; last product-code-bearing baseline: `b88f254d8caba3f6cafa7e7426d411a2ffc9d66a` (intervening #424 commit is documentation/evidence-only).
- Focused Dataset + parent Chart composition tests: **14/14**. Full Release solution build: **0 warnings / 0 errors**. Full Release suite: **1108/1108**, 0 failed / 0 skipped.
- `Bluent.UI.Charts` and `Bluent.UI.Demo.Pages` Release builds each passed with warnings as errors: **0 warnings / 0 errors**. Chart TypeScript/Vite bundle build passed and `npm audit` found **0 vulnerabilities**; generated `dist` output was restored and is not part of this evidence update.
- A fresh Microsoft Edge Debug WebAssembly run on the current #424 source passed **7/7**: live Chart canvas, Chart-owned canvas naming/focus, semantic companion table, missing-key gaps/em-dash representation, native update button/caption, both Dataset snapshots/table refreshing after update, and no page-level horizontal overflow at 320px. No runtime JavaScript exception was recorded. The current report and screenshot are under `docs/v3/quality/evidence/issue-424/runtime/m81-chart-dataset/`.
- The original #509 report also contains 7 assertions (7/7); the earlier `8/8` README figure was a documentation typo and is corrected here.
- Scope boundary: `Dataset.cs` is unchanged after the #509 merge. Subsequent edits to the parent `Chart.cs` belong to later Chart issues #535 and #530, not to M81. The current full suite and focused parent/Dataset tests cover the resulting integrated state. No separate production-published InteractiveServer Dataset matrix, native Windows Contrast Themes, spoken Narrator/NVDA/VoiceOver, physical-device run or independent human designer/pixel-diff certification is claimed.

Earlier implementation-in-progress language in this file records the pre-merge checkpoint only; the merge and current status above are authoritative.