# Chart Title API and asset inventory (Issue #533)

| Surface | Existing source | Issue #533 change | Compatibility |
|---|---|---|---|
| Razor component | `src/Bluent.UI.Charts/Components/Title.cs` | Nullable plugin reference, parent validation during parameter application, safe/idempotent disposal; preserve live in-place update. | Ten direct parameters unchanged. |
| Chart.js configuration helper | `src/Bluent.UI.Charts/ChartJs/ChartTitlePlugin.cs` | No change. | Existing public CLR helper and JSON shape preserved. |
| Font/padding values | `ChartFontConfig.cs`, `ChartPaddingConfig.cs` | Reuse unchanged. | No new type or parameter. |
| Theme adapter | `src/Bluent.UI.Charts.Scripts/src/ChartJs.ts` | No TypeScript source/API change in #533; regenerate the tracked `src/Bluent.UI.Charts/wwwroot/bluent.ui.charts.js` bundle so its Subtitle secondary-foreground default matches the already committed source while Title remains primary. | No JS export, CSS rule, parameter or consumer plugin contract change. |
| Parent chart DOM/accessibility | `Chart.cs` and existing chart interop | No change. | Canvas naming, keyboard/focus/live region and text alternatives remain parent/consumer-owned. |
| Demo | `src/Bluent.UI.Demo.Pages/Pages/Components/Charts.razor` | Bind all Title parameters, edit typography/padding, toggle visibility, synchronize chart accessible name. | Demo-only; no public API change. |
| Tests | `tests/RegexSampleGeneratorTest/ChartTitleRenderSemanticsTests.cs` | Add source/API, plugin serialization/update/disposal, render-boundary, demo and theme-precedence tests. | Test-only addition. |
| Docs/design/evidence | `docs/v3/components`, `docs/v3/design`, `docs/v3/quality`, `.agents/skills` | Add Title-specific reference, contract, review/evidence and task Skill. | Additive v3 documentation only. |

## Asset and dependency audit

- No new Sass/CSS selector, stylesheet, token, font/image/icon asset or localization resource.
- No new JavaScript module, export, observer, event listener or runtime dependency. The tracked bundle contains only the compiled output of the existing subtitle-secondary / title-primary theme adapter.
- Existing Chart.js package version, plugin serialization discriminator (`title`), public helper visibility and consumer option precedence remain unchanged.
- Existing 2.x files, released assets, NuGet packages, tags and deployments remain untouched.
