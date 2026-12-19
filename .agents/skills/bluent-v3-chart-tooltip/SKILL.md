# Bluent v3 Chart Tooltip — Issue #534

> Unreleased v3 Chart child work. Use only on `v3/issue-534-tooltip`, targeting `bluent-v3`. Existing 2.x Chart documentation and released packages remain authoritative for shipped consumers.

## Sources of truth

- Issue: https://github.com/vrassouli/Bluent/issues/534
- Parent: https://github.com/vrassouli/Bluent/issues/486
- Historical dynamic configuration finding: #411
- Canonical reference: `docs/v3/components/chart-tooltip.md`
- Parent composition: `docs/v3/components/chart-composition.md`
- Design/API contract: `docs/v3/design/CHART-TOOLTIP-DESIGN-AND-API-CONTRACT.md`
- API/asset inventory: `docs/v3/design/CHART-TOOLTIP-API-ASSET-INVENTORY.md`
- Evidence/review: `docs/v3/quality/evidence/issue-534/README.md`, `docs/v3/quality/reviews/issue-534.md`
- Migration: M108 in `docs/v3/design/MIGRATION-IMPACT-LEDGER.md`
- Owned Penpot: Bluent v3 Design System, Page 125 (`0d68bf3d-d0b1-80ec-8009-1e887a9792cf`), Board `#534 · Chart.js tooltip anatomy, behavior & accessibility` (`0d68bf3d-d0b1-80ec-8009-1e887ab6a645`). AI-authored editable engineering proposal; not independent human sign-off or pixel-diff certification.
- Component: `src/Bluent.UI.Charts/Components/Tooltip.cs`
- Existing plugin helper: `src/Bluent.UI.Charts/ChartJs/ChartTooltipPlugin.cs`
- Parent / theme adapter: `src/Bluent.UI.Charts/Components/Chart.cs`, `src/Bluent.UI.Charts.Scripts/src/ChartJs.ts`
- Existing live sample: `/components/charts`, `src/Bluent.UI.Demo.Pages/Pages/Components/Charts.razor`
- Focused tests: `tests/RegexSampleGeneratorTest/ChartTooltipRenderSemanticsTests.cs`

## Public API — preserve exactly

- The only direct `[Parameter]` is `Enabled : bool`, default `true`.
- `Chart` remains the required cascading parent.
- `Tooltip` derives directly from `ComponentBase` and implements `IDisposable`.
- Preserve the existing public `ChartTooltipPlugin` CLR helper, public getter, constructor and JSON payload. Its key is `tooltip` and `[JsonIgnore]`; no `Key` property is serialized.
- The helper's Enabled setter is assembly-internal so the Razor child can update the registered instance without adding a public setter to the existing API.
- Do not add a DOM wrapper, inherited visual base, ChildContent, Id/Class/Style/AdditionalAttributes, role, tabindex, event, callback, JS export, CSS, token, localization resource or package dependency.
- Use one Tooltip child per Chart because plugin options are keyed by the unique Chart.js key `tooltip`.

## Ownership and lifecycle

- Tooltip configures only the existing native Chart.js canvas tooltip. Chart.js paints it inside the canvas; this is not the generic `Bluent.UI.Tooltip` DOM overlay.
- `OnInitialized` validates the cascading Chart, creates one `ChartTooltipPlugin(Enabled)` and registers it once.
- `OnParametersSet` validates the parent and updates that same plugin's Enabled property in place. Never remove/re-add or append another plugin for a parameter change.
- `Dispose` is safe before registration, unregisters the actual plugin once and clears the local reference.
- Chart owns canvas/Chart.js initialization, update/serialization, keyboard active point, focus, accessible name, polite live region, consumer semantic data table, theme/Fluent tokens, text direction, responsive sizing, Reduced Motion and Forced Colors.
- Disabling tooltip affects only tooltip painting; it must not disable Chart keyboard navigation or its active-point announcements.
- Don't claim the painted canvas tooltip is independently exposed as `role=tooltip`. Consumers provide meaningful Chart naming/description and a semantic table or text alternative for important data.
- RTL follows the computed direction of the canvas, without reordering data/category/series. Explicit Chart.js options retain precedence.

## Regression and showcase expectations

- The historical #411 finding highlighted stale Tooltip configuration after parameter changes. Cover true→false→true updates and assert that the serialized plugin options update while the registered plugin identity/count remain stable.
- Cover one direct parameter, default, plugin JSON shape/key omission, parent validation, no-independent-DOM/focus surface, null-safe idempotent disposal, and the existing demo live toggle.
- Reuse the existing Charts showcase: it already contains a Tooltip Enabled binding, Disable/Enable tooltip control, a disabled tooltip example, Dark and Persian RTL Chart specimens. Do not duplicate these demo sections.
- Test actual Chart.js runtime updates with a WebAssembly browser probe; renderer serialization checks alone do not prove the canvas runtime was updated.

## Verification

```powershell
dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter FullyQualifiedName~ChartTooltipRenderSemanticsTests
dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter FullyQualifiedName~ChartCompositionContractTests
dotnet test tests/RegexSampleGeneratorTest/RegexSampleGeneratorTest.csproj --configuration Release --no-restore --filter FullyQualifiedName~ChartCompositionRenderSemanticsTests
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/quality/run_v3_chart_tooltip_gallery.ps1
dotnet build src/Bluent.UI.Charts/Bluent.UI.Charts.csproj --configuration Release --no-restore -warnaserror
dotnet build src/Bluent.UI.Demo.Pages/Bluent.UI.Demo.Pages.csproj --configuration Release --no-restore -warnaserror
npm run build --prefix src/Bluent.UI.Charts.Scripts
python scripts/quality/check_v3_docs_contract.py
python scripts/quality/check_v3_skill_contract.py
python scripts/quality/check_markdown_links.py
dotnet build Bluent.sln --configuration Release --no-restore -warnaserror
dotnet test Bluent.sln --configuration Release --no-build --no-restore
git diff --check
```

Use `scripts/quality/run_v3_chart_tooltip_gallery.ps1` / `probe_v3_chart_tooltip_gallery.mjs` for the actual Edge WebAssembly gallery. The probe imports the exact `/_content/Bluent.UI.Charts/bluent.ui.charts.js` module loaded by the app, resolves the main composition canvas by its accessible label, reads `ChartJs.instances`, and asserts the incoming adapter config plus live Chart.js `options.plugins.tooltip.enabled` across true→false→true while confirming adapter and Chart identity are stable. Never use the separate Dynamic Chart Builder canvas as the live-toggle target. Run the probe on the exact candidate head and retain its JSON/screenshots under `docs/v3/quality/evidence/issue-534/runtime/`. Production InteractiveServer is a separate acceptance matrix. Browser-emulated Forced Colors/Reduced Motion is not native Windows/macOS validation; Chromium AX is not spoken Narrator/NVDA/VoiceOver acceptance.

## Release boundary

Keep source, tests, docs, Skills and runtime evidence on `v3/issue-534-tooltip`, with a PR to `bluent-v3`. Do not merge into `Dev`/`main`, modify released 2.x packages/docs/assets, tag, publish stable NuGet or deploy. Project #5 moves to Review only after exact-head PR and evidence are ready; Done requires accepted merge into `bluent-v3`.