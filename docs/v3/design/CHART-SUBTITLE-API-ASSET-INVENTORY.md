# Chart Subtitle — API and asset inventory (Issue #532)

## Component and public API

| Item | Evidence | Classification |
| --- | --- | --- |
| Subtitle | src/Bluent.UI.Charts/Components/Subtitle.cs | Public Blazor child component; package Bluent.UI.Charts; namespace Bluent.UI.Charts.Components. |
| Display | Subtitle.cs | Direct parameter; bool, default true. |
| Text | Subtitle.cs | Direct required string parameter (EditorRequired). |
| Family / Size / Weight / Style | Subtitle.cs | Direct nullable font parameters. |
| Bottom / Left / Right / Top | Subtitle.cs | Direct nullable padding parameters. |
| Subtitle.Chart | Subtitle.cs | Required cascading parent. |
| ChartSubtitlePlugin | src/Bluent.UI.Charts/ChartJs/ChartSubtitlePlugin.cs | Internal Chart.js model; plugin key subtitle. |
| ChartFontConfig | src/Bluent.UI.Charts/ChartJs/ChartFontConfig.cs | Existing shared font configuration model. |
| ChartPaddingConfig | src/Bluent.UI.Charts/ChartJs/ChartPaddingConfig.cs | Existing shared padding configuration model. |

Exactly ten direct properties carry Parameter. Subtitle derives directly from ComponentBase, implements IDisposable, and does not inherit the Bluent visual/Tooltip surface. It has no ChildContent, standalone markup, event, callback, role, tabindex, keyboard or focus API.

## Parent and lifecycle path

1. Chart provides the cascading ChartJs parent.
2. Subtitle.OnInitialized validates its parent, builds ChartSubtitlePlugin from current values and registers it with the parent.
3. Subtitle.OnParametersSet updates the currently registered plugin in place; it does not register a duplicate.
4. Subtitle.Dispose unregisters the active plugin and clears the component reference. Repeated disposal and disposal before successful registration are safe.
5. The parent Chart builds current options from its plugin collection and sends the configuration through ChartJsInterop.

The plugin key is subtitle. Use one Subtitle child per Chart because the parent's plugin options are keyed by unique plugin key.

## Theme and rendering assets

| Asset | Role |
| --- | --- |
| src/Bluent.UI.Charts/Components/Subtitle.cs | Public component API and registration/update/disposal lifecycle. |
| src/Bluent.UI.Charts/ChartJs/ChartSubtitlePlugin.cs | Internal Chart.js subtitle options. |
| src/Bluent.UI.Charts/ChartJs/ChartFontConfig.cs | Font mapping. |
| src/Bluent.UI.Charts/ChartJs/ChartPaddingConfig.cs | Padding mapping. |
| src/Bluent.UI.Charts.Scripts/src/ChartJs.ts | Per-canvas Fluent theme defaults; secondary foreground for subtitle, primary foreground for title, explicit plugin options retain precedence. |
| src/Bluent.UI.Demo.Pages/Pages/Components/Charts.razor | Main live all-parameter composition, visibility toggle, dark-theme and Persian RTL specimens. |
| tests/RegexSampleGeneratorTest/ChartSubtitleRenderSemanticsTests.cs | Focused API, serialized plugin, update, disposal, renderer, demo and theme regression tests. |
| docs/v3/design/CHART-SUBTITLE-DESIGN-AND-API-CONTRACT.md | Owned editable Penpot page/board and decisions. |
| docs/v3/components/chart-subtitle.md | Canonical v3 component reference. |

No new stylesheet, JavaScript export/module, localization, service, public enum, package dependency or static asset is introduced. The TypeScript change is confined to the existing parent Chart theme adapter.

## Test inventory

ChartSubtitleRenderSemanticsTests covers exact direct parameter inventory/defaults, plugin registration and JSON payload, in-place parameter update without stale/duplicate registration, safe idempotent disposal, missing parent, no independent DOM/focus surface, demo coverage, secondary Fluent subtitle foreground and consumer override precedence.

Parent Chart composition and real-browser tests remain required for canvas keyboard/accessibility, direction, theme observation, responsive sizing, Forced Colors and Reduced Motion.